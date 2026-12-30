// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Multi-Game Character Asset & Cache Manager (0 dependencies)
 * Powered by the open community StreamHelperAssets repository (github.com/joaorb64/StreamHelperAssets).
 *
 * All downloaded character renders & metadata are cached locally inside data/assets/
 * (excluded from Git via .gitignore) so tournaments run 100% offline once cached.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { isPathInside, writeFileAtomic, writeJsonAtomic as writeJsonAtomicSafe, safeFetchBuffer } from './safe-io.mjs';

const RAW_BASE = 'https://raw.githubusercontent.com/joaorb64/StreamHelperAssets/main';

export const FEATURED_GAMES = [
  // Modern Majors & Headliners
  { id: 'tekken8',        name: 'Tekken 8',                                 defaultPack: 'full',   packs: ['full', 'vs_renders', 'costume_select'] },
  { id: 'sf6',            name: 'Street Fighter 6',                         defaultPack: 'full',   packs: ['full', 'versus_screen', 'art', 'comic', 'chibi', 'pixel_art'] },
  { id: 'ggst',           name: 'Guilty Gear -STRIVE-',                     defaultPack: 'full',   packs: ['full', 'chibi'] },
  { id: 'riotpl',         name: '2XKO',                                     defaultPack: 'full',   packs: ['full', 'lol'] },
  { id: 'ffcotw',         name: 'Fatal Fury: City of the Wolves',           defaultPack: 'full',   packs: ['full'] },
  { id: 'kofxv',          name: 'The King of Fighters XV',                  defaultPack: 'full',   packs: ['full'] },
  { id: 'gbvsr',          name: 'Granblue Fantasy Versus: Rising',          defaultPack: 'full',   packs: ['full'] },
  { id: 'uni2',           name: 'Under Night In-Birth II [Sys:Celes]',      defaultPack: 'full',   packs: ['full', 'chibi'] },
  { id: 'mk1',            name: 'Mortal Kombat 1',                          defaultPack: 'full',   packs: ['full', 'portrait', 'costume'] },
  { id: 'ssbu',           name: 'Super Smash Bros. Ultimate',               defaultPack: 'full',   packs: ['full', 'vs_renders', 'portrait', 'mural_art'] },
  { id: 'roa2',           name: 'Rivals of Aether II',                      defaultPack: 'full',   packs: ['full', 'art', 'costume', 'css', 'profile'] },
  { id: 'mtfs',           name: 'Marvel Tōkon: Fighting Souls',             defaultPack: 'full',   packs: ['full', 'costume', 'stand'] },
  { id: 'hxhnxi',         name: 'Hunter × Hunter: Nen × Impact',            defaultPack: 'full',   packs: ['full'] },
  { id: 'invs',           name: 'Invincible VS',                            defaultPack: 'full',   packs: ['full'] },
  { id: 'vf6',            name: 'Virtua Fighter Crossroads',                defaultPack: 'full',   packs: ['full'] },
  { id: 'altfg',          name: 'Avatar Legends: The Fighting Game',        defaultPack: 'full',   packs: ['full', 'art', 'support'] },
  // Beloved FGC Staples, Anime & Tag Fighters
  { id: 'sg',             name: 'Skullgirls: 2nd Encore+',                  defaultPack: 'full',   packs: ['full'] },
  { id: 'mbtl',           name: 'Melty Blood: Type Lumina',                 defaultPack: 'full',   packs: ['full', 'full_website', 'tsukihime'] },
  { id: 'bbcf',           name: 'BlazBlue: Central Fiction',                defaultPack: 'full',   packs: ['full'] },
  { id: 'bbtag',          name: 'BlazBlue Cross Tag Battle',                defaultPack: 'full',   packs: ['full'] },
  { id: 'dbfz',           name: 'Dragon Ball FighterZ',                     defaultPack: 'full',   packs: ['full'] },
  { id: 'umvc3',          name: 'Ultimate Marvel vs. Capcom 3',             defaultPack: 'full',   packs: ['full'] },
  { id: 'dnfduel',        name: 'DNF Duel',                                 defaultPack: 'full',   packs: ['full', 'mobile'] },
  { id: 'sc6',            name: 'SoulCalibur VI',                           defaultPack: 'full',   packs: ['full'] },
  { id: 'samsho2019',     name: 'Samurai Shodown (2019)',                   defaultPack: 'full',   packs: ['full'] },
  { id: 'killerinstinct', name: 'Killer Instinct (2013)',                   defaultPack: 'full',   packs: ['full'] },
  { id: 'p4au',           name: 'Persona 4 Arena Ultimax',                  defaultPack: 'full',   packs: ['full', 'top8'] },
  { id: 'doa6',           name: 'Dead or Alive 6',                          defaultPack: 'full',   packs: ['full'] },
  { id: 'pbrave',         name: 'Pocket Bravery',                           defaultPack: 'full',   packs: ['full', 'victory', 'defeat'] },
  { id: 'idols',          name: 'Idol Showdown: Next Fes',                  defaultPack: 'full',   packs: ['full', 'art'] },
  { id: 'prbftg',         name: 'Power Rangers: Battle for the Grid',       defaultPack: 'full',   packs: ['full'] },
  { id: 'bh',             name: 'Brawlhalla',                               defaultPack: 'full',   packs: ['full'] },
  // Legendary Retro & Classic Tournament Titles
  { id: 'sf3ts',          name: 'Street Fighter III: 3rd Strike',           defaultPack: 'full',   packs: ['full', 'full_new', 'portrait'] },
  { id: 'mvc2',           name: 'Marvel vs. Capcom 2',                      defaultPack: 'full',   packs: ['full'] },
  { id: 'ssf2x',          name: 'Super Street Fighter II Turbo',            defaultPack: 'full',   packs: ['full', 'hyper_full', 'remix_sprite'] },
  { id: 'usfiv',          name: 'Ultra Street Fighter IV',                  defaultPack: 'full',   packs: ['full'] },
  { id: 'ssbm',           name: 'Super Smash Bros. Melee',                  defaultPack: 'full',   packs: ['full', 'portrait'] },
  { id: 'kof02um',        name: 'The King of Fighters 2002: Unlimited Match', defaultPack: 'full', packs: ['full', 'full_win'] },
  { id: 'kof98umfe',      name: 'The King of Fighters \'98 UM Final Edition', defaultPack: 'mobile', packs: ['mobile'] },
  { id: 'kofxiii',        name: 'The King of Fighters XIII',                defaultPack: 'full',   packs: ['full', 'portrait'] },
  { id: 'garoumotw',      name: 'Garou: Mark of the Wolves',                defaultPack: 'full',   packs: ['full', 'portrait'] },
  { id: 'ggxrd2',         name: 'Guilty Gear Xrd REV 2',                    defaultPack: 'full',   packs: ['full'] },
  { id: 'ggxxacpr',       name: 'Guilty Gear XX Accent Core Plus R',        defaultPack: 'full',   packs: ['full'] },
  { id: 'vsav',           name: 'Vampire Savior',                           defaultPack: 'full',   packs: ['full', 'full_new', 'portrait'] },
  { id: 'mbaacc',         name: 'Melty Blood Actress Again Current Code',   defaultPack: 'full',   packs: ['full', 'banner'] },
  { id: 'tekken7',        name: 'Tekken 7',                                 defaultPack: 'full',   packs: ['full'] }
];

const FALLBACK_T8_ROSTER = [
  'Alisa', 'Anna', 'Armor King', 'Asuka', 'Azucena', 'Bryan Fury', 'Claudio', 'Clive',
  'Devil Jin', 'Dragunov', 'Eddy', 'Fahkumram', 'Feng', 'Heihachi', 'Hwoarang', 'Jack-8',
  'Jin Kazama', 'Jun Kazama', 'Kazuya Mishima', 'King', 'Kuma', 'Lars', 'Lee Chaolan',
  'Leo', 'Leroy', 'Lidia', 'Lili', 'Marshall Law', 'Nina Williams', 'Panda', 'Paul Phoenix',
  'Raven', 'Reina', 'Shaheen', 'Steve', 'Victor', 'Xiaoyu', 'Yoshimitsu', 'Zafina'
];

function safeSeg(s) {
  const raw = String(s || '').trim();
  if (!raw || raw.includes('..') || raw.includes('/') || raw.includes('\\') || raw.includes('\0')) return '';
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleaned || cleaned === '.' || cleaned === '..') return '';
  return cleaned.slice(0, 64);
}

function norm(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function cleanDisplayNameFromFilename(rawName) {
  const base = String(rawName || '').replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '');
  let cleaned = base
    .replace(/^chara[_-]?\d+[_-]?/i, '')
    .replace(/^(render|portrait|full|art|char|fighter|splash|img)[_-]+/i, '')
    .replace(/^\d{1,3}[_\s.-]+(?=[a-zA-Z])/, '')
    .replace(/[_-]+(0?\d|render|portrait|full|art|splash|vs|hd|4k|cutout|transparent)$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) cleaned = base.replace(/[_-]+/g, ' ').trim() || 'Character';
  // Preserve already-mixed casing (e.g. "KOF XV", "A.K.I."), otherwise Title Case
  if (cleaned === cleaned.toLowerCase() || cleaned === cleaned.toUpperCase()) {
    cleaned = cleaned.toLowerCase().replace(/\b([a-z])/g, (_, ch) => ch.toUpperCase());
  }
  return cleaned.slice(0, 60);
}

function isCustomPackId(id) {
  return /^custom_[a-z0-9_-]{1,64}$/i.test(String(id || '').trim());
}

export const GAME_SHORT_BADGES = Object.freeze({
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
  tekken7: 'TEKKEN 7'
});

const STARTGG_VIDEOGAME_ID_MAP = Object.freeze({
  '1': 'ssbm',
  '17': 'tekken7',
  '18': 'umvc3',
  '24': 'sc6',
  '287': 'dbfz',
  '1386': 'ssbu',
  '33945': 'ggst',
  '39281': 'kofxv',
  '43868': 'sf6',
  '48548': 'mk1',
  '48599': 'gbvsr',
  '49783': 'tekken8',
  '50203': 'uni2'
});

const GAME_MATCH_RULES = [
  { id: 'tekken8',        re: /\b(tekken\s*8|tekken8|t8)\b/ },
  { id: 'tekken7',        re: /\b(tekken\s*7|tekken7|t7)\b/ },
  { id: 'sf6',            re: /\b(street\s*fighter\s*6|street\s*fighter\s*vi|sf\s*6|sf6)\b/ },
  { id: 'ggst',           re: /\b(guilty\s*gear\s*strive|gg\s*strive|ggst)\b/ },
  { id: 'riotpl',         re: /\b(2xko|project\s*l|riotpl)\b/ },
  { id: 'mtfs',           re: /\b(marvel\s*tokon|tokon\s*fighting\s*souls|mtfs)\b/ },
  { id: 'ffcotw',         re: /\b(fatal\s*fury\s*city\s*of\s*the\s*wolves|city\s*of\s*the\s*wolves|ffcotw|cotw)\b/ },
  { id: 'kofxv',          re: /\b(king\s*of\s*fighters\s*(xv|15)|kof\s*(xv|15)|kofxv)\b/ },
  { id: 'gbvsr',          re: /\b(granblue\s*fantasy\s*versus\s*rising|granblue\s*rising|gbvsr)\b/ },
  { id: 'uni2',           re: /\b(under\s*night\s*in\s*birth\s*(ii|2)|sys\s*celes|uni\s*2|uni2)\b/ },
  { id: 'mk1',            re: /\b(mortal\s*kombat\s*1|mk\s*1|mk1)\b/ },
  { id: 'ssbu',           re: /\b(super\s*smash\s*bros\s*ultimate|smash\s*ultimate|ssbu)\b/ },
  { id: 'ssbm',           re: /\b(super\s*smash\s*bros\s*melee|smash\s*melee|ssbm)\b/ },
  { id: 'roa2',           re: /\b(rivals\s*of\s*aether\s*(ii|2)|rivals\s*2|roa2)\b/ },
  { id: 'hxhnxi',         re: /\b(hunter\s*x\s*hunter\s*nen\s*impact|nen\s*impact|hxhnxi)\b/ },
  { id: 'invs',           re: /\b(invincible\s*vs|invs)\b/ },
  { id: 'vf6',            re: /\b(virtua\s*fighter\s*(6|crossroads)|vf\s*6|vf6)\b/ },
  { id: 'altfg',          re: /\b(avatar\s*legends\s*the\s*fighting\s*game|avatar\s*legends|altfg)\b/ },
  { id: 'sg',             re: /\b(skullgirls)\b/ },
  { id: 'mbtl',           re: /\b(melty\s*blood\s*type\s*lumina|type\s*lumina|mbtl)\b/ },
  { id: 'mbaacc',         re: /\b(melty\s*blood\s*actress\s*again|mbaacc)\b/ },
  { id: 'bbtag',          re: /\b(blazblue\s*cross\s*tag|bbtag)\b/ },
  { id: 'bbcf',           re: /\b(blazblue\s*central\s*fiction|bbcf)\b/ },
  { id: 'dbfz',           re: /\b(dragon\s*ball\s*fighterz|dbfz)\b/ },
  { id: 'umvc3',          re: /\b(ultimate\s*marvel\s*vs\s*capcom\s*3|umvc3)\b/ },
  { id: 'mvc2',           re: /\b(marvel\s*vs\s*capcom\s*2|mvc2)\b/ },
  { id: 'dnfduel',        re: /\b(dnf\s*duel|dnfduel)\b/ },
  { id: 'sc6',            re: /\b(soul\s*calibur\s*(vi|6)|soulcalibur\s*(vi|6)|sc\s*6|sc6)\b/ },
  { id: 'samsho2019',     re: /\b(samurai\s*shodown|samsho)\b/ },
  { id: 'killerinstinct', re: /\b(killer\s*instinct)\b/ },
  { id: 'p4au',           re: /\b(persona\s*4\s*arena\s*ultimax|p4au)\b/ },
  { id: 'doa6',           re: /\b(dead\s*or\s*alive\s*6|doa\s*6|doa6)\b/ },
  { id: 'pbrave',         re: /\b(pocket\s*bravery|pbrave)\b/ },
  { id: 'idols',          re: /\b(idol\s*showdown)\b/ },
  { id: 'prbftg',         re: /\b(power\s*rangers\s*battle\s*for\s*the\s*grid|battle\s*for\s*the\s*grid|prbftg)\b/ },
  { id: 'bh',             re: /\b(brawlhalla)\b/ },
  { id: 'sf3ts',          re: /\b(street\s*fighter\s*(iii|3)\s*3rd\s*strike|3rd\s*strike|third\s*strike|sf3ts|sf3)\b/ },
  { id: 'ssf2x',          re: /\b(super\s*street\s*fighter\s*(ii|2)\s*turbo|super\s*turbo|ssf2x|ssf2t)\b/ },
  { id: 'usfiv',          re: /\b(ultra\s*street\s*fighter\s*(iv|4)|usf\s*4|usf4|usfiv)\b/ },
  { id: 'kof02um',        re: /\b(king\s*of\s*fighters\s*2002|kof\s*2002|kof02um)\b/ },
  { id: 'kof98umfe',      re: /\b(king\s*of\s*fighters\s*98|kof\s*98|kof98umfe)\b/ },
  { id: 'kofxiii',        re: /\b(king\s*of\s*fighters\s*(xiii|13)|kof\s*(xiii|13)|kofxiii)\b/ },
  { id: 'garoumotw',      re: /\b(garou\s*mark\s*of\s*the\s*wolves|garou\s*motw|garoumotw)\b/ },
  { id: 'ggxrd2',         re: /\b(guilty\s*gear\s*xrd|ggxrd2|ggxrd)\b/ },
  { id: 'ggxxacpr',       re: /\b(guilty\s*gear\s*xx|accent\s*core\s*plus\s*r|ggxxacpr|acpr)\b/ },
  { id: 'vsav',           re: /\b(vampire\s*savior|darkstalkers\s*3|vsav)\b/ }
];

const NON_GAME_EVENT_RE = /^(free\s*plays?|casuals?|friendlies|open\s*play|spectators?|venue(\s*pass)?|pass|registration|check\s*in|side\s*events?|miscellaneous|misc|other|general|community|unknown|tournament|fighting\s*games?)$/;

function formatShortGameBadge(gameId, fallbackName = '') {
  const id = String(gameId || '').trim().toLowerCase();
  if (id && GAME_SHORT_BADGES[id]) return GAME_SHORT_BADGES[id];
  let txt = String(fallbackName || gameId || '').trim().replace(/\s+/g, ' ');
  if (txt.length > 24 && txt.includes(':')) {
    const head = txt.split(':')[0].trim();
    if (head.length >= 2 && head.length <= 24) txt = head;
  }
  if (txt.length > 24) {
    const cut = txt.slice(0, 24);
    const lastSpace = cut.lastIndexOf(' ');
    txt = (lastSpace >= 6 ? cut.slice(0, lastSpace) : cut).trim();
  }
  return txt.toUpperCase();
}

export function resolveGameFromTournament(input = {}, catalogIndex = null, customPacks = []) {
  const rawGameId = String(input?.gameId || input?.demoGame || '').trim();
  const rawGameName = String(input?.gameName || input?.game || '').trim();
  const rawEventName = String(input?.eventName || input?.selectedEventName || '').trim();
  const rawVgId = String(input?.videogameId || input?.selectedEventVideogameId || '').trim();

  const normEv = norm(rawEventName);
  const normGm = norm(rawGameName);

  // Never force a game change on non-competitive venue/free-play entries (e.g. "Free plays")
  if (!rawGameId && normEv && NON_GAME_EVENT_RE.test(normEv)) {
    return null;
  }

  const featuredById = new Map(FEATURED_GAMES.map(g => [g.id, g]));
  const customById = new Map((Array.isArray(customPacks) ? customPacks : []).map(p => [p.id, p]));
  const buildCatalogResult = (id, source) => {
    const feat = featuredById.get(id);
    if (feat) {
      return { id: feat.id, name: feat.name, badge: formatShortGameBadge(feat.id, feat.name), catalogMatch: true, source };
    }
    const cust = customById.get(id);
    if (cust) {
      return { id: cust.id, name: cust.name, badge: formatShortGameBadge('', cust.name), catalogMatch: true, source };
    }
    const rem = catalogIndex && !id.startsWith('_') ? catalogIndex[id] : null;
    if (rem) {
      const rName = rem.name || id.toUpperCase();
      return { id, name: rName, badge: formatShortGameBadge(id, rName), catalogMatch: true, source };
    }
    return null;
  };

  // 0. Explicit asset gameId (e.g. Demo mode or saved mapping)
  if (rawGameId) {
    const direct = buildCatalogResult(rawGameId.toLowerCase(), 'gameId') || buildCatalogResult(rawGameId, 'gameId');
    if (direct) return direct;
  }

  // 1. Curated rules against official gameName first (most authoritative: handles "SF Nocturno" -> "Street Fighter 6")
  if (normGm && !NON_GAME_EVENT_RE.test(normGm)) {
    for (const rule of GAME_MATCH_RULES) {
      if (rule.re.test(normGm)) {
        const res = buildCatalogResult(rule.id, 'gameName');
        if (res) return res;
      }
    }
  }

  // 2. Known Start.gg numeric videogameId
  if (rawVgId && STARTGG_VIDEOGAME_ID_MAP[rawVgId]) {
    const res = buildCatalogResult(STARTGG_VIDEOGAME_ID_MAP[rawVgId], 'videogameId');
    if (res) return res;
  }

  // 3. Curated rules against eventName (e.g. "TEKKEN 8 StarFest26", "Marvel Tokon StarFest26", "2XKO StarFest26")
  if (normEv) {
    for (const rule of GAME_MATCH_RULES) {
      if (rule.re.test(normEv)) {
        const res = buildCatalogResult(rule.id, 'eventName');
        if (res) return res;
      }
    }
  }

  // 4. Exact/normalized match against all 189+ cached StreamHelperAssets games & custom packs
  const lookupTargets = [normGm, normEv].filter(t => t && t.length >= 2 && !NON_GAME_EVENT_RE.test(t));
  if (lookupTargets.length && catalogIndex && typeof catalogIndex === 'object') {
    for (const target of lookupTargets) {
      for (const key of Object.keys(catalogIndex)) {
        if (key.startsWith('_')) continue;
        const g = catalogIndex[key];
        const gNorm = norm(g?.name || '');
        const kNorm = norm(key);
        if ((gNorm && (gNorm === target || (gNorm.length >= 5 && target.includes(gNorm)))) || (kNorm.length >= 3 && kNorm === target)) {
          const res = buildCatalogResult(key, 'catalog');
          if (res) return res;
        }
      }
    }
  }
  if (lookupTargets.length && customById.size) {
    for (const target of lookupTargets) {
      for (const pack of customById.values()) {
        const pNorm = norm(pack.name || '');
        if (pNorm && (pNorm === target || (pNorm.length >= 5 && target.includes(pNorm)))) {
          return buildCatalogResult(pack.id, 'customPack');
        }
      }
    }
  }

  // 5. Real non-catalog game name fallback (lets Brackets show accurate game badge without breaking asset packs)
  if (rawGameName && normGm && !NON_GAME_EVENT_RE.test(normGm)) {
    return {
      id: '',
      name: rawGameName,
      badge: formatShortGameBadge('', rawGameName),
      catalogMatch: false,
      source: 'gameName-raw'
    };
  }

  return null;
}

export function createAssetManager(dataDir) {
  const ASSETS_DIR = path.join(dataDir, 'assets');
  const AVATARS_DIR = path.join(dataDir, 'avatars');
  const BRANDING_DIR = path.join(dataDir, 'branding');
  const CUSTOM_CHAR_DIR = path.join(ASSETS_DIR, '_custom');
  const CUSTOM_CHAR_MANIFEST = path.join(CUSTOM_CHAR_DIR, 'manifest.json');
  const CUSTOM_PACKS_DIR = path.join(ASSETS_DIR, '_custom_packs');
  const CUSTOM_PACKS_INDEX = path.join(CUSTOM_PACKS_DIR, 'packs.json');
  const VS_CUSTOM_DIR = path.join(ASSETS_DIR, '_vs_custom');
  const INDEX_CACHE_FILE = path.join(ASSETS_DIR, 'catalog_index.json');

  for (const d of [ASSETS_DIR, AVATARS_DIR, BRANDING_DIR, CUSTOM_CHAR_DIR, CUSTOM_PACKS_DIR, VS_CUSTOM_DIR]) {
    fs.mkdirSync(d, { recursive: true });
  }

  const memConfigCache = new Map();
  const inFlightRenders = new Map();
  const packPadHint = new Map();
  let remoteCatalogCache = null;

  const downloadJob = {
    running: false,
    game: '',
    pack: '',
    done: 0,
    total: 0,
    cached: 0,
    failed: 0,
    currentChar: '',
    error: ''
  };

  function readJsonFile(fp) {
    try {
      if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8'));
    } catch {}
    return null;
  }

  function writeJsonAtomic(fp, obj) {
    writeJsonAtomicSafe(fp, obj);
  }

  async function fetchRemoteJson(relPath, localCachePath, maxAgeMs = 12 * 3600 * 1000) {
    const cached = readJsonFile(localCachePath);
    if (cached && cached._fetchedAt && (Date.now() - cached._fetchedAt) < maxAgeMs) {
      return cached;
    }
    try {
      const res = await fetch(`${RAW_BASE}/${relPath}`, {
        headers: { 'User-Agent': 'FGC-Open-Scorebars/1.1' },
        signal: AbortSignal.timeout(10000)
      });
      if (!res.ok) {
        if (cached) return cached;
        throw new Error(`Asset config HTTP ${res.status} for ${relPath}`);
      }
      const data = await res.json();
      data._fetchedAt = Date.now();
      writeJsonAtomic(localCachePath, data);
      return data;
    } catch (err) {
      if (cached) return cached;
      throw err;
    }
  }

  async function getFullRemoteIndex(forceRefresh = false) {
    if (remoteCatalogCache && !forceRefresh) return remoteCatalogCache;
    try {
      const idx = await fetchRemoteJson('assets.json', INDEX_CACHE_FILE, forceRefresh ? 0 : 24 * 3600 * 1000);
      remoteCatalogCache = idx;
      return idx;
    } catch {
      return remoteCatalogCache || readJsonFile(INDEX_CACHE_FILE) || null;
    }
  }

  function countCachedPngs(gameId, packId) {
    const dir = path.join(ASSETS_DIR, safeSeg(gameId), safeSeg(packId));
    try {
      if (!fs.existsSync(dir)) return 0;
      return fs.readdirSync(dir).filter(f => /\.(png|webp|jpg|jpeg)$/i.test(f)).length;
    } catch {
      return 0;
    }
  }

  const ALLOWED_CHAR_EXTS = ['.png', '.webp', '.jpg', '.jpeg', '.svg'];

  function readCustomCharManifest() {
    const raw = readJsonFile(CUSTOM_CHAR_MANIFEST);
    const entries = (raw && raw.entries && typeof raw.entries === 'object') ? { ...raw.entries } : {};
    let changed = false;
    // Drop entries whose backing file no longer exists
    for (const [key, item] of Object.entries(entries)) {
      const fp = item?.filename ? path.join(CUSTOM_CHAR_DIR, path.basename(item.filename)) : '';
      if (!fp || !fs.existsSync(fp)) {
        delete entries[key];
        changed = true;
      }
    }
    // Reconcile any legacy/orphan <game>__<slug>.<ext> files on disk
    try {
      for (const de of fs.readdirSync(CUSTOM_CHAR_DIR, { withFileTypes: true })) {
        if (!de.isFile()) continue;
        const fname = de.name;
        if (fname.startsWith('.') || fname.endsWith('.json') || fname.endsWith('.tmp')) continue;
        const ext = path.extname(fname).toLowerCase();
        if (!ALLOWED_CHAR_EXTS.includes(ext)) continue;
        const stem = fname.slice(0, -ext.length);
        const sepIdx = stem.indexOf('__');
        if (sepIdx <= 0) continue;
        const gameId = safeSeg(stem.slice(0, sepIdx));
        const slug = safeSeg(stem.slice(sepIdx + 2));
        if (!gameId || !slug) continue;
        const key = `${gameId}__${slug}`;
        if (!entries[key]) {
          let mtime = Date.now();
          try { mtime = Math.round(fs.statSync(path.join(CUSTOM_CHAR_DIR, fname)).mtimeMs); } catch {}
          entries[key] = {
            game: gameId,
            slug,
            name: cleanDisplayNameFromFilename(slug),
            filename: fname,
            updatedAt: mtime
          };
          changed = true;
        }
      }
    } catch {}
    if (changed) {
      try { writeJsonAtomic(CUSTOM_CHAR_MANIFEST, { entries }); } catch {}
    }
    return entries;
  }

  function writeCustomCharManifest(entries) {
    writeJsonAtomic(CUSTOM_CHAR_MANIFEST, { entries });
  }

  function listCustomCharsForGame(gameId) {
    const g = safeSeg(gameId || 'tekken8');
    const entries = readCustomCharManifest();
    return Object.values(entries)
      .filter(e => e && e.game === g && e.filename)
      .map(e => ({
        game: e.game,
        slug: e.slug,
        name: e.name || cleanDisplayNameFromFilename(e.slug),
        filename: e.filename,
        url: `/media/custom/${encodeURIComponent(e.filename)}?v=${e.updatedAt || 1}`,
        updatedAt: e.updatedAt || 0
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  function deleteCustomCharacter(gameId, charQuery) {
    const g = safeSeg(gameId || 'tekken8');
    const slug = norm(charQuery || '').replace(/\s+/g, '_');
    if (!g || !slug) throw new Error('Missing game or character name.');
    const entries = readCustomCharManifest();
    const key = `${g}__${slug}`;
    let removed = false;
    if (entries[key]?.filename) {
      const fp = path.join(CUSTOM_CHAR_DIR, path.basename(entries[key].filename));
      if (fs.existsSync(fp)) { fs.unlinkSync(fp); removed = true; }
      delete entries[key];
    }
    for (const ext of ALLOWED_CHAR_EXTS) {
      const fp = path.join(CUSTOM_CHAR_DIR, `${key}${ext}`);
      if (fs.existsSync(fp)) { fs.unlinkSync(fp); removed = true; }
    }
    writeCustomCharManifest(entries);
    return { ok: true, removed, game: g, slug };
  }

  function readCustomPacksIndex() {
    const raw = readJsonFile(CUSTOM_PACKS_INDEX);
    const packs = (raw && raw.packs && typeof raw.packs === 'object') ? { ...raw.packs } : {};
    let changed = false;
    for (const [id, pack] of Object.entries(packs)) {
      if (!isCustomPackId(id) || !pack || typeof pack !== 'object') {
        delete packs[id];
        changed = true;
        continue;
      }
      const pDir = path.join(CUSTOM_PACKS_DIR, id);
      const chars = (pack.characters && typeof pack.characters === 'object') ? { ...pack.characters } : {};
      for (const [slug, ch] of Object.entries(chars)) {
        const fp = ch?.filename ? path.join(pDir, path.basename(ch.filename)) : '';
        if (!fp || !fs.existsSync(fp)) {
          delete chars[slug];
          changed = true;
        }
      }
      // Also pick up any files dropped directly inside the pack folder on disk
      if (fs.existsSync(pDir)) {
        try {
          for (const de of fs.readdirSync(pDir, { withFileTypes: true })) {
            if (!de.isFile()) continue;
            const fname = de.name;
            if (fname.startsWith('.') || fname.endsWith('.tmp') || fname.endsWith('.json')) continue;
            const ext = path.extname(fname).toLowerCase();
            if (!ALLOWED_CHAR_EXTS.includes(ext)) continue;
            const stem = fname.slice(0, -ext.length);
            const slug = norm(stem).replace(/\s+/g, '_');
            if (!slug) continue;
            const alreadyByFile = Object.values(chars).some(c => c?.filename === fname);
            if (!chars[slug] && !alreadyByFile) {
              let mtime = Date.now();
              try { mtime = Math.round(fs.statSync(path.join(pDir, fname)).mtimeMs); } catch {}
              chars[slug] = {
                slug,
                name: cleanDisplayNameFromFilename(fname),
                filename: fname,
                updatedAt: mtime
              };
              changed = true;
            }
          }
        } catch {}
      }
      packs[id] = {
        id,
        name: String(pack.name || id).trim() || id,
        description: String(pack.description || '').trim(),
        createdAt: Number(pack.createdAt) || Date.now(),
        updatedAt: Number(pack.updatedAt) || Date.now(),
        characters: chars
      };
    }
    if (changed) {
      try { writeJsonAtomic(CUSTOM_PACKS_INDEX, { packs }); } catch {}
    }
    return packs;
  }

  function writeCustomPacksIndex(packs) {
    writeJsonAtomic(CUSTOM_PACKS_INDEX, { packs });
  }

  function listCustomPacks() {
    const packs = readCustomPacksIndex();
    return Object.values(packs)
      .map(p => {
        const chars = Object.values(p.characters || {}).sort((a, b) => a.name.localeCompare(b.name));
        return {
          id: p.id,
          name: p.name,
          description: p.description || '',
          isCustomPack: true,
          featured: true,
          defaultPack: 'custom',
          charCount: chars.length,
          previewUrls: chars.slice(0, 4).map(c => `/api/assets/render?game=${encodeURIComponent(p.id)}&pack=custom&char=${encodeURIComponent(c.name)}&v=${c.updatedAt || 1}`),
          createdAt: p.createdAt,
          updatedAt: p.updatedAt,
          packs: [{ id: 'custom', name: 'Custom Pack', cachedCount: chars.length }]
        };
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  function createCustomPack({ name, description = '' }) {
    const cleanName = String(name || '').trim().slice(0, 64);
    if (!cleanName) throw new Error('Please enter a name for the Custom Pack.');
    const packs = readCustomPacksIndex();
    const baseSlug = (norm(cleanName).replace(/\s+/g, '_') || 'pack').slice(0, 42);
    let id = `custom_${baseSlug}`;
    let n = 2;
    while (packs[id]) {
      id = `custom_${baseSlug}_${n++}`;
    }
    const pDir = path.join(CUSTOM_PACKS_DIR, id);
    fs.mkdirSync(pDir, { recursive: true });
    const now = Date.now();
    packs[id] = {
      id,
      name: cleanName,
      description: String(description || '').trim().slice(0, 140),
      createdAt: now,
      updatedAt: now,
      characters: {}
    };
    writeCustomPacksIndex(packs);
    return listCustomPacks().find(p => p.id === id);
  }

  function renameCustomPack({ id, name, description }) {
    const pid = safeSeg(id);
    if (!isCustomPackId(pid)) throw new Error('Invalid Custom Pack ID.');
    const packs = readCustomPacksIndex();
    if (!packs[pid]) throw new Error('Custom Pack not found.');
    const cleanName = String(name || '').trim().slice(0, 64);
    if (!cleanName) throw new Error('Pack name cannot be empty.');
    packs[pid].name = cleanName;
    if (description !== undefined) {
      packs[pid].description = String(description || '').trim().slice(0, 140);
    }
    packs[pid].updatedAt = Date.now();
    writeCustomPacksIndex(packs);
    return listCustomPacks().find(p => p.id === pid);
  }

  function deleteCustomPack(id) {
    const pid = safeSeg(id);
    if (!isCustomPackId(pid)) throw new Error('Invalid Custom Pack ID.');
    const packs = readCustomPacksIndex();
    if (!packs[pid]) throw new Error('Custom Pack not found.');
    const resolvedBase = path.resolve(CUSTOM_PACKS_DIR);
    const pDir = path.resolve(resolvedBase, pid);
    if (pDir.startsWith(resolvedBase + path.sep) && fs.existsSync(pDir)) {
      fs.rmSync(pDir, { recursive: true, force: true });
    }
    delete packs[pid];
    writeCustomPacksIndex(packs);
    return { ok: true, deletedId: pid };
  }

  function decodeAndValidateImageDataUrl(dataUrl) {
    const m = String(dataUrl || '').match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$/i);
    if (!m) throw new Error('Invalid image format. Please upload PNG, JPG, WebP, or SVG.');
    const rawExt = m[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? '.jpg' : rawExt === 'svg+xml' ? '.svg' : `.${rawExt}`;
    let buf = Buffer.from(m[2], 'base64');
    if (buf.length < 12) throw new Error('Image file is empty or corrupted.');
    if (buf.length > 6 * 1024 * 1024) throw new Error('Image exceeds 6 MB limit.');
    if (!verifyImageMagic(buf, ext)) {
      throw new Error(`File signature does not match a valid ${ext.toUpperCase()} image.`);
    }
    if (ext === '.svg') buf = sanitizeSvgBuffer(buf);
    return { ext, buf };
  }

  function saveCharacterToCustomPack({ packId, name, dataUrl, overwrite = true }) {
    const pid = safeSeg(packId);
    if (!isCustomPackId(pid)) throw new Error('Invalid Custom Pack ID.');
    const packs = readCustomPacksIndex();
    const pack = packs[pid];
    if (!pack) throw new Error('Custom Pack not found.');
    const cleanName = String(name || '').trim().slice(0, 64);
    const slug = norm(cleanName).replace(/\s+/g, '_').slice(0, 56);
    if (!slug) throw new Error('Character name is required.');
    if (!overwrite && pack.characters?.[slug]) {
      return { ok: true, skipped: true, slug, name: pack.characters[slug].name };
    }
    const { ext, buf } = decodeAndValidateImageDataUrl(dataUrl);
    const pDir = path.join(CUSTOM_PACKS_DIR, pid);
    if (!isPathInside(CUSTOM_PACKS_DIR, pDir)) throw new Error('Invalid pack path.');
    fs.mkdirSync(pDir, { recursive: true });
    const fname = `${slug}${ext}`;
    const fp = path.join(pDir, fname);
    writeFileAtomic(fp, buf);
    for (const oldExt of ALLOWED_CHAR_EXTS) {
      if (oldExt === ext) continue;
      const oldFp = path.join(pDir, `${slug}${oldExt}`);
      if (fs.existsSync(oldFp)) { try { fs.unlinkSync(oldFp); } catch {} }
    }
    const now = Date.now();
    pack.characters[slug] = { slug, name: cleanName, filename: fname, updatedAt: now };
    pack.updatedAt = now;
    writeCustomPacksIndex(packs);
    return {
      ok: true,
      skipped: false,
      slug,
      name: cleanName,
      filename: fname,
      url: `/api/assets/render?game=${encodeURIComponent(pid)}&pack=custom&char=${encodeURIComponent(cleanName)}&v=${now}`
    };
  }

  function deleteCustomPackCharacter(packId, charQuery) {
    const pid = safeSeg(packId);
    if (!isCustomPackId(pid)) throw new Error('Invalid Custom Pack ID.');
    const packs = readCustomPacksIndex();
    const pack = packs[pid];
    if (!pack) throw new Error('Custom Pack not found.');
    const slug = norm(charQuery || '').replace(/\s+/g, '_');
    if (!slug) throw new Error('Character name is required.');
    const entry = pack.characters[slug] || Object.values(pack.characters).find(c => c.slug === charQuery || norm(c.name) === norm(charQuery));
    const targetSlug = entry?.slug || slug;
    const pDir = path.join(CUSTOM_PACKS_DIR, pid);
    if (entry?.filename) {
      const fp = path.join(pDir, path.basename(entry.filename));
      if (fs.existsSync(fp)) { try { fs.unlinkSync(fp); } catch {} }
    }
    for (const ext of ALLOWED_CHAR_EXTS) {
      const fp = path.join(pDir, `${targetSlug}${ext}`);
      if (fs.existsSync(fp)) { try { fs.unlinkSync(fp); } catch {} }
    }
    delete pack.characters[targetSlug];
    pack.updatedAt = Date.now();
    writeCustomPacksIndex(packs);
    return { ok: true, packId: pid, slug: targetSlug };
  }

  function bulkImportCharacters({ targetType = 'custom-pack', game = 'tekken8', packId = '', newPackName = '', newPackDescription = '', overwrite = true, items = [] }) {
    if (!Array.isArray(items) || !items.length) {
      throw new Error('No image files provided for import.');
    }
    let resolvedPackId = safeSeg(packId);
    let resolvedGame = safeSeg(game || 'tekken8');

    if (targetType === 'new-pack' || (newPackName && !resolvedPackId)) {
      const created = createCustomPack({ name: newPackName || 'Custom Pack', description: newPackDescription || '' });
      resolvedPackId = created.id;
      resolvedGame = created.id;
      targetType = 'custom-pack';
    } else if (targetType === 'custom-pack' || isCustomPackId(resolvedPackId) || isCustomPackId(resolvedGame)) {
      resolvedPackId = isCustomPackId(resolvedPackId) ? resolvedPackId : resolvedGame;
      resolvedGame = resolvedPackId;
      targetType = 'custom-pack';
    }

    let imported = 0;
    let skipped = 0;
    const failed = [];
    const savedNames = [];

    for (const item of items) {
      const rawName = String(item?.name || '').trim() || cleanDisplayNameFromFilename(item?.filename || '');
      try {
        if (targetType === 'custom-pack') {
          const out = saveCharacterToCustomPack({
            packId: resolvedPackId,
            name: rawName,
            dataUrl: item?.dataUrl,
            overwrite: overwrite !== false
          });
          if (out.skipped) skipped++;
          else { imported++; savedNames.push(out.name); }
        } else {
          const slug = norm(rawName).replace(/\s+/g, '_');
          if (!slug) throw new Error('Empty character name');
          if (overwrite === false && getCustomCharFile(resolvedGame, rawName)) {
            skipped++;
            continue;
          }
          saveUploadedImage({ kind: 'character', name: rawName, dataUrl: item?.dataUrl, game: resolvedGame });
          imported++;
          savedNames.push(rawName);
        }
      } catch (err) {
        failed.push({ name: rawName || item?.filename || 'file', error: err.message });
      }
    }

    return {
      ok: true,
      targetType,
      targetGame: resolvedGame,
      packId: targetType === 'custom-pack' ? resolvedPackId : '',
      imported,
      skipped,
      failed,
      savedNames
    };
  }

  async function listGames(includeAll = true, forceRefresh = false) {
    const idx = await getFullRemoteIndex(forceRefresh);
    const featuredIds = new Set(FEATURED_GAMES.map(g => g.id));
    const customPacks = listCustomPacks();

    const EXCLUDED_PACKS = new Set(['base_files', 'stage_icon', 'stage_bg', 'variant_icon', 'webm', 'video']);
    const buildGameInfo = (id, fallbackName, fallbackPacks) => {
      const remote = idx?.[id];
      const packsObj = remote?.assets || {};
      const packKeys = Object.keys(packsObj).filter(p => !EXCLUDED_PACKS.has(p));
      const packs = packKeys.length ? packKeys : (fallbackPacks || ['full']);
      const defaultPack = packs.includes('full') ? 'full' : packs[0] || 'full';
      const cachedCounts = {};
      for (const p of packs) cachedCounts[p] = countCachedPngs(id, p);
      return {
        id,
        name: remote?.name || fallbackName || id.toUpperCase(),
        featured: featuredIds.has(id),
        defaultPack,
        packs: packs.map(p => ({
          id: p,
          name: packsObj[p]?.name || p.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
          cachedCount: cachedCounts[p] || 0
        }))
      };
    };

    const featured = FEATURED_GAMES.map(g => buildGameInfo(g.id, g.name, g.packs));
    if (!includeAll || !idx) {
      return {
        customPacks,
        featured,
        totalCatalogGames: (idx ? Object.keys(idx).filter(k => !k.startsWith('_')).length : featured.length) + customPacks.length,
        all: [...customPacks, ...featured]
      };
    }

    const others = [];
    for (const key of Object.keys(idx)) {
      if (key.startsWith('_') || featuredIds.has(key)) continue;
      const g = idx[key];
      const packsObj = g?.assets || {};
      const packKeys = Object.keys(packsObj).filter(p => !EXCLUDED_PACKS.has(p));
      if (!packKeys.length) continue;
      others.push(buildGameInfo(key, g.name || key, packKeys));
    }
    others.sort((a, b) => a.name.localeCompare(b.name));
    return {
      customPacks,
      featured,
      totalCatalogGames: customPacks.length + featured.length + others.length,
      all: [...customPacks, ...featured, ...others]
    };
  }

  async function getGameConfigs(gameId, packId = 'full') {
    const g = safeSeg(gameId || 'tekken8');
    const p = safeSeg(packId || 'full');
    const memKey = `${g}/${p}`;
    if (memConfigCache.has(memKey)) return memConfigCache.get(memKey);

    const baseFile = path.join(ASSETS_DIR, g, 'base_config.json');
    const packFile = path.join(ASSETS_DIR, g, `${p}_config.json`);

    const [baseCfg, packCfg] = await Promise.all([
      fetchRemoteJson(`games/${g}/base_files/config.json`, baseFile),
      fetchRemoteJson(`games/${g}/${p}/config.json`, packFile)
    ]);

    const result = { game: g, pack: p, baseCfg, packCfg };
    memConfigCache.set(memKey, result);
    return result;
  }

  /**
   * Generates ordered candidate filenames for StreamHelperAssets packs.
   * Handles both single-digit (`_0.png`, Tekken/SF6/GGST/MK1/etc.) and 2-digit zero-padded
   * (`_00.png`, Super Smash Bros. Ultimate & other Smash/platform titles), plus no-skin & WebP fallbacks.
   */
  function buildCharFilenameCandidates(gameId, packId, packCfg, codename, skinIdx = 0) {
    const prefix = packCfg?.prefix || '';
    const postfix = packCfg?.postfix || '';
    const raw1 = `${prefix}${codename}${postfix}${skinIdx}.png`;
    const pad2 = `${prefix}${codename}${postfix}${String(skinIdx).padStart(2, '0')}.png`;
    const hintKey = `${gameId}/${packId}`;
    const preferPad2 =
      packPadHint.get(hintKey) === '2' ||
      (packPadHint.get(hintKey) !== '1' && (gameId === 'ssbu' || /^chara_/i.test(prefix)));

    const list = [];
    const pushUnique = (fn) => { if (fn && !list.includes(fn)) list.push(fn); };
    if (preferPad2) {
      pushUnique(pad2);
      pushUnique(raw1);
    } else {
      pushUnique(raw1);
      pushUnique(pad2);
    }
    if (skinIdx === 0) {
      pushUnique(`${prefix}${codename}.png`);
      pushUnique(preferPad2
        ? `${prefix}${codename}${postfix}${String(skinIdx).padStart(2, '0')}.webp`
        : `${prefix}${codename}${postfix}${skinIdx}.webp`);
    }
    return { candidates: list, pad2, raw1 };
  }

  function findCachedCharFile(packDir, candidates) {
    for (const fn of candidates) {
      const lp = path.join(packDir, fn);
      if (fs.existsSync(lp)) {
        try {
          if (fs.statSync(lp).size > 200) return { filename: fn, localPath: lp };
        } catch {}
      }
    }
    return null;
  }

  function getCustomCharFile(gameId, charName) {
    const g = safeSeg(gameId || 'tekken8');
    const slug = norm(charName).replace(/\s+/g, '_');
    if (!g || !slug) return null;
    const key = `${g}__${slug}`;
    for (const ext of ALLOWED_CHAR_EXTS) {
      const fp = path.join(CUSTOM_CHAR_DIR, `${key}${ext}`);
      if (fs.existsSync(fp)) return fp;
    }
    return null;
  }

  function matchCustomPackCharacter(pack, queryName) {
    const chars = Object.values(pack?.characters || {});
    const q = norm(queryName);
    if (!q || !chars.length) return null;
    for (const c of chars) {
      if (norm(c.name) === q || norm(c.slug) === q) return c;
    }
    for (const c of chars) {
      const cn = norm(c.name);
      if (cn && (cn.includes(q) || q.includes(cn))) return c;
    }
    return null;
  }

  function matchCharacterEntry(baseCfg, queryName) {
    const map = baseCfg?.character_to_codename || {};
    const q = norm(queryName);
    if (!q) return null;

    // 1. Exact full name / smashgg_name / codename match
    for (const [displayName, meta] of Object.entries(map)) {
      if (displayName.toLowerCase() === 'random') continue;
      if (
        norm(displayName) === q ||
        norm(meta?.smashgg_name) === q ||
        norm(meta?.codename) === q ||
        norm(meta?.en_name) === q
      ) {
        return { displayName, ...meta };
      }
    }
    // 2. Clean prefix / word match (e.g., "Bryan Fury" <-> "Bryan", "Xiao" <-> "Ling Xiaoyu")
    for (const [displayName, meta] of Object.entries(map)) {
      if (displayName.toLowerCase() === 'random') continue;
      const dn = norm(displayName);
      const sn = norm(meta?.smashgg_name || '');
      if (dn.includes(q) || q.includes(dn) || (sn && (sn.includes(q) || q.includes(sn)))) {
        return { displayName, ...meta };
      }
    }
    return null;
  }

  function buildSupportRosterEntries(gameId, baseCfg, supportCfg) {
    const packDir = path.join(ASSETS_DIR, gameId, 'support');
    const map = baseCfg?.character_to_codename || {};
    const hasSizes = Boolean(supportCfg?.image_sizes && Object.keys(supportCfg.image_sizes).length);
    const out = [];
    for (const [parentName, meta] of Object.entries(map)) {
      if (parentName.toLowerCase() === 'random') continue;
      const codename = meta?.codename;
      const skins = meta?.skin_name;
      if (!codename || !skins || typeof skins !== 'object') continue;
      for (const [k, skinObj] of Object.entries(skins)) {
        const supName = String(skinObj?.name || '').trim();
        if (!supName) continue;
        const skinIdx = Number(k);
        if (!Number.isFinite(skinIdx)) continue;
        const size = supportCfg?.image_sizes?.[codename]?.[String(skinIdx)] || null;
        if (hasSizes && !size) continue;
        const { candidates } = buildCharFilenameCandidates(gameId, 'support', supportCfg, codename, skinIdx);
        const hit = findCachedCharFile(packDir, candidates);
        out.push({
          name: supName,
          shortName: supName,
          parentChar: parentName,
          codename,
          skinIdx,
          pack: 'support',
          isSupport: true,
          filename: hit ? hit.filename : candidates[0],
          cached: Boolean(hit),
          custom: false,
          customOnly: false,
          thumbUrl: '',
          updatedAt: 0,
          hasAsset: true,
          eyesight: null,
          size,
          rescale: 1
        });
      }
    }
    out.sort((a, b) => a.name.localeCompare(b.name));
    return out;
  }

  function matchSupportEntry(baseCfg, supportCfg, queryName) {
    const cleanQ = String(queryName || '').replace(/^support:/i, '').replace(/\s*\(support\)\s*$/i, '').trim();
    const q = norm(cleanQ);
    if (!q) return null;
    const entries = buildSupportRosterEntries('', baseCfg, supportCfg);
    for (const e of entries) {
      if (norm(e.name) === q) return { displayName: e.name, codename: e.codename, skinIdx: e.skinIdx, parentChar: e.parentChar };
    }
    for (const e of entries) {
      const en = norm(e.name);
      if (en.includes(q) || q.includes(en)) return { displayName: e.name, codename: e.codename, skinIdx: e.skinIdx, parentChar: e.parentChar };
    }
    return null;
  }

  async function getRoster(gameId = 'tekken8', packId = 'full') {
    const g = safeSeg(gameId || 'tekken8');
    const p = safeSeg(packId || 'full');

    // Custom Pack roster (100% local offline)
    if (isCustomPackId(g)) {
      const packs = readCustomPacksIndex();
      const pack = packs[g];
      if (!pack) throw new Error(`Custom Pack not found: ${g}`);
      const characters = Object.values(pack.characters || {})
        .map(c => ({
          name: c.name,
          shortName: c.name,
          codename: c.slug,
          filename: c.filename,
          cached: true,
          custom: true,
          customOnly: true,
          hasAsset: true,
          thumbUrl: `/api/assets/render?game=${encodeURIComponent(g)}&pack=custom&char=${encodeURIComponent(c.name)}&v=${c.updatedAt || 1}`,
          updatedAt: c.updatedAt || 0,
          eyesight: null,
          size: null,
          rescale: 1
        }))
        .sort((a, b) => a.name.localeCompare(b.name));
      return {
        game: g,
        gameName: pack.name,
        description: pack.description || '',
        pack: 'custom',
        packName: 'Custom Pack',
        isCustomPack: true,
        credits: 'Local Custom Pack',
        total: characters.length,
        cachedCount: characters.length,
        customCount: characters.length,
        characters
      };
    }

    const customCharsForGame = listCustomCharsForGame(g);
    const customBySlug = new Map(customCharsForGame.map(c => [c.slug, c]));

    const appendExtraCustomChars = (characters) => {
      const seenSlugs = new Set(characters.map(c => norm(c.name).replace(/\s+/g, '_')));
      for (const cc of customCharsForGame) {
        if (seenSlugs.has(cc.slug)) continue;
        seenSlugs.add(cc.slug);
        characters.push({
          name: cc.name,
          shortName: cc.name,
          codename: cc.slug,
          filename: cc.filename,
          cached: true,
          custom: true,
          customOnly: true,
          hasAsset: true,
          thumbUrl: cc.url,
          updatedAt: cc.updatedAt,
          eyesight: null,
          size: null,
          rescale: 1
        });
      }
    };

    try {
      const { baseCfg, packCfg } = await getGameConfigs(g, p);
      const isSupportPack = p === 'support' || (Array.isArray(packCfg?.type) && packCfg.type.includes('support'));
      if (isSupportPack) {
        const characters = buildSupportRosterEntries(g, baseCfg, packCfg);
        const cachedCount = characters.filter(c => c.cached).length;
        return {
          game: g,
          gameName: baseCfg.name || g.toUpperCase(),
          pack: p,
          packName: packCfg.name || p,
          isCustomPack: false,
          isSupportPack: true,
          credits: packCfg.credits || 'StreamHelperAssets Community',
          total: characters.length,
          cachedCount,
          customCount: 0,
          characters,
          supportCharacters: []
        };
      }
      const packDir = path.join(ASSETS_DIR, g, p);
      const map = baseCfg.character_to_codename || {};
      const characters = [];

      for (const [displayName, meta] of Object.entries(map)) {
        if (displayName.toLowerCase() === 'random') continue;
        const codename = meta?.codename;
        if (!codename) continue;
        const { candidates, pad2, raw1 } = buildCharFilenameCandidates(g, p, packCfg, codename, 0);
        const hit = findCachedCharFile(packDir, candidates);
        if (hit && !packPadHint.has(`${g}/${p}`)) {
          if (hit.filename === pad2 && pad2 !== raw1) packPadHint.set(`${g}/${p}`, '2');
          else if (hit.filename === raw1) packPadHint.set(`${g}/${p}`, '1');
        }
        const filename = hit ? hit.filename : candidates[0];
        const customFile = getCustomCharFile(g, displayName);
        const customMeta = customBySlug.get(norm(displayName).replace(/\s+/g, '_')) || null;
        const eye = packCfg?.eyesights?.[codename]?.['0'] || packCfg?.eyesights?.[codename] || null;
        const size = packCfg?.image_sizes?.[codename]?.['0'] || packCfg?.image_sizes?.[codename] || null;
        const rescale = packCfg?.rescaling_factor?.[codename]?.['0'] || 1;
        const hasPackMeta = Boolean(
          (packCfg?.eyesights && Object.keys(packCfg.eyesights).length) ||
          (packCfg?.image_sizes && Object.keys(packCfg.image_sizes).length)
        );
        const hasAsset = Boolean(customFile) || Boolean(hit) || !hasPackMeta || Boolean(eye) || Boolean(size);
        characters.push({
          name: displayName,
          shortName: meta?.smashgg_name || displayName,
          codename,
          filename,
          cached: Boolean(customFile) || Boolean(hit),
          custom: Boolean(customFile),
          customOnly: false,
          thumbUrl: customMeta ? customMeta.url : '',
          updatedAt: customMeta?.updatedAt || 0,
          hasAsset,
          eyesight: eye,
          size,
          rescale
        });
      }
      appendExtraCustomChars(characters);
      characters.sort((a, b) => a.name.localeCompare(b.name));
      let supportCharacters = [];
      const catGame = FEATURED_GAMES.find(x => x.id === g);
      if (catGame?.packs?.includes('support')) {
        try {
          const { packCfg: supCfg } = await getGameConfigs(g, 'support');
          supportCharacters = buildSupportRosterEntries(g, baseCfg, supCfg);
        } catch {}
      }
      const cachedCount = characters.filter(c => c.cached).length;
      const customCount = characters.filter(c => c.custom).length;
      return {
        game: g,
        gameName: baseCfg.name || g.toUpperCase(),
        pack: p,
        packName: packCfg.name || p,
        isCustomPack: false,
        credits: packCfg.credits || 'StreamHelperAssets Community',
        total: characters.length,
        cachedCount,
        customCount,
        characters,
        supportCharacters
      };
    } catch (err) {
      // Offline fallback for Tekken 8 if never fetched yet
      if (g === 'tekken8') {
        const characters = FALLBACK_T8_ROSTER.map(name => {
          const cf = getCustomCharFile('tekken8', name);
          const cm = customBySlug.get(norm(name).replace(/\s+/g, '_')) || null;
          return {
            name, shortName: name, codename: norm(name),
            cached: Boolean(cf), custom: Boolean(cf), customOnly: false,
            thumbUrl: cm ? cm.url : '', updatedAt: cm?.updatedAt || 0,
            hasAsset: true, eyesight: null, size: null, rescale: 1
          };
        });
        appendExtraCustomChars(characters);
        characters.sort((a, b) => a.name.localeCompare(b.name));
        return {
          game: 'tekken8',
          gameName: 'Tekken 8',
          pack: p,
          packName: p,
          isCustomPack: false,
          offlineFallback: true,
          error: err.message,
          total: characters.length,
          cachedCount: characters.filter(c => c.cached).length,
          customCount: characters.filter(c => c.custom).length,
          characters
        };
      }
      throw err;
    }
  }

  /**
   * Resolves a character render PNG on disk; if not cached yet, fetches it on demand
   * from StreamHelperAssets and caches it atomically under data/assets/<game>/<pack>/.
   */
  async function ensureCharacterRender(gameId, packId, charQuery, skinIdx = 0) {
    const g = safeSeg(gameId || 'tekken8');
    const forceSupport = /^support:/i.test(String(charQuery || '').trim());
    const rawP = safeSeg(forceSupport ? 'support' : (packId || 'full'));
    const catEntry = FEATURED_GAMES.find(x => x.id === g);
    const p = (catEntry && Array.isArray(catEntry.packs) && catEntry.packs.length && !catEntry.packs.includes(rawP))
      ? (catEntry.defaultPack || catEntry.packs[0] || 'full')
      : rawP;

    // 0. Custom Pack direct local resolution (100% offline)
    if (isCustomPackId(g)) {
      const packs = readCustomPacksIndex();
      const pack = packs[g];
      if (!pack) return null;
      const hit = matchCustomPackCharacter(pack, charQuery);
      if (!hit?.filename) return null;
      const resolvedBase = path.resolve(CUSTOM_PACKS_DIR, g);
      const fp = path.resolve(resolvedBase, path.basename(hit.filename));
      if (!fp.startsWith(resolvedBase + path.sep) || !fs.existsSync(fp)) return null;
      return {
        filePath: fp,
        custom: true,
        codename: hit.slug,
        displayName: hit.name
      };
    }

    // 1. Check custom user-uploaded PNG first (exact slug or manifest match)
    const customFile = getCustomCharFile(g, charQuery);
    if (customFile) {
      return { filePath: customFile, custom: true };
    }
    const qNorm = norm(charQuery);
    if (qNorm) {
      const customList = listCustomCharsForGame(g);
      const mCustom = customList.find(c => norm(c.name) === qNorm || norm(c.slug) === qNorm);
      if (mCustom?.filename) {
        const fp = path.join(CUSTOM_CHAR_DIR, path.basename(mCustom.filename));
        if (fs.existsSync(fp)) return { filePath: fp, custom: true, displayName: mCustom.name };
      }
    }

    const { baseCfg, packCfg } = await getGameConfigs(g, p);
    const isSupportPack = p === 'support' || (Array.isArray(packCfg?.type) && packCfg.type.includes('support'));
    let matched = isSupportPack
      ? matchSupportEntry(baseCfg, packCfg, charQuery)
      : matchCharacterEntry(baseCfg, charQuery);
    if (!matched?.codename) {
      if (!isSupportPack && catEntry?.packs?.includes('support')) {
        return ensureCharacterRender(g, 'support', charQuery, 0);
      }
      return null;
    }
    const effectiveSkinIdx = (typeof matched.skinIdx === 'number') ? matched.skinIdx : skinIdx;

    // Also check custom upload keyed by canonical displayName
    const customCanon = getCustomCharFile(g, matched.displayName);
    if (customCanon) return { filePath: customCanon, custom: true };

    const { candidates, pad2, raw1 } = buildCharFilenameCandidates(g, p, packCfg, matched.codename, effectiveSkinIdx);
    const packDir = path.join(ASSETS_DIR, g, p);
    fs.mkdirSync(packDir, { recursive: true });

    const cachedHit = findCachedCharFile(packDir, candidates);
    if (cachedHit) {
      return {
        filePath: cachedHit.localPath,
        codename: matched.codename,
        displayName: matched.displayName,
        eyesight: packCfg?.eyesights?.[matched.codename]?.[String(effectiveSkinIdx)] || null,
        size: packCfg?.image_sizes?.[matched.codename]?.[String(effectiveSkinIdx)] || null
      };
    }

    // Download from StreamHelperAssets raw CDN and cache atomically (coalesce concurrent requests)
    const flightKey = `${g}/${p}/${matched.codename}/${effectiveSkinIdx}`;
    if (inFlightRenders.has(flightKey)) {
      return inFlightRenders.get(flightKey);
    }
    const task = (async () => {
      for (const filename of candidates) {
        const remoteUrl = `${RAW_BASE}/games/${g}/${p}/${encodeURIComponent(filename)}`;
        const res = await fetch(remoteUrl, {
          headers: { 'User-Agent': 'FGC-Open-Scorebars/1.1' },
          signal: AbortSignal.timeout(12000)
        });
        if (!res.ok) continue;

        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length <= 200) continue;
        const localPath = path.join(packDir, filename);
        if (!isPathInside(ASSETS_DIR, localPath)) continue;
        writeFileAtomic(localPath, buf);

        if (filename === pad2 && pad2 !== raw1) packPadHint.set(`${g}/${p}`, '2');
        else if (filename === raw1) packPadHint.set(`${g}/${p}`, '1');

        return {
          filePath: localPath,
          codename: matched.codename,
          displayName: matched.displayName,
          eyesight: packCfg?.eyesights?.[matched.codename]?.[String(effectiveSkinIdx)] || null,
          size: packCfg?.image_sizes?.[matched.codename]?.[String(effectiveSkinIdx)] || null
        };
      }
      // Fallback to skin 0 if requested alt skin doesn't exist
      if (effectiveSkinIdx !== 0 && !isSupportPack) return ensureCharacterRender(g, p, charQuery, 0);
      return null;
    })();
    inFlightRenders.set(flightKey, task);
    try {
      return await task;
    } finally {
      inFlightRenders.delete(flightKey);
    }
  }

  /**
   * Bulk-downloads all character renders in a chosen game/pack into data/assets/<game>/<pack>/
   * with a concurrency pool of 6 so an entire roster caches offline in seconds.
   */
  async function startPackDownload(gameId, packId = 'full') {
    if (downloadJob.running) {
      return { alreadyRunning: true, ...downloadJob };
    }
    const g = safeSeg(gameId || 'tekken8');
    if (isCustomPackId(g)) {
      throw new Error('Custom Packs are already stored 100% locally offline.');
    }
    const p = safeSeg(packId || 'full');
    const roster = await getRoster(g, p);

    Object.assign(downloadJob, {
      running: true,
      game: g,
      pack: p,
      done: 0,
      total: roster.characters.length,
      cached: 0,
      failed: 0,
      currentChar: 'Starting...',
      error: ''
    });

    const queue = [...roster.characters];
    const concurrency = 6;

    const worker = async () => {
      while (queue.length > 0 && downloadJob.running) {
        const ch = queue.shift();
        if (!ch) break;
        downloadJob.currentChar = ch.name;
        try {
          const ok = await ensureCharacterRender(g, p, ch.name, ch.skinIdx ?? 0);
          if (ok) downloadJob.cached++;
          else downloadJob.failed++;
        } catch {
          downloadJob.failed++;
        }
        downloadJob.done++;
      }
    };

    Promise.all(Array.from({ length: concurrency }, () => worker()))
      .catch(err => { downloadJob.error = err.message; })
      .finally(() => {
        downloadJob.running = false;
        downloadJob.currentChar = 'Done';
      });

    return { started: true, ...downloadJob };
  }

  function getDownloadStatus() {
    return { ...downloadJob };
  }

  function clearPackCache(gameId, packId) {
    const g = safeSeg(gameId);
    const p = safeSeg(packId);
    if (!g || !p) throw new Error('Missing game or pack id');
    if (isCustomPackId(g)) {
      throw new Error('Use Delete Custom Pack to remove a local Custom Pack.');
    }
    const dir = path.join(ASSETS_DIR, g, p);
    if (!isPathInside(ASSETS_DIR, dir)) {
      throw new Error('Invalid game or pack path.');
    }
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
    memConfigCache.delete(`${g}/${p}`);
    return { cleared: true, game: g, pack: p };
  }

  const ALLOWED_REMOTE_IMAGE_HOSTS = [
    'images.start.gg', 'www.start.gg', 'start.gg', 'images.smash.gg',
    'challonge.com', 'assets.challonge.com', 's3.amazonaws.com', 'secure.gravatar.com',
    'parry.gg', 'parrygg.b-cdn.net'
  ];

  function isAllowedRemoteImageUrl(rawUrl) {
    try {
      const u = new URL(rawUrl);
      if (u.protocol !== 'https:') return false;
      return ALLOWED_REMOTE_IMAGE_HOSTS.some(h => u.hostname === h || u.hostname.endsWith(`.${h}`));
    } catch {
      return false;
    }
  }

  function verifyImageMagic(buf, ext) {
    if (!Buffer.isBuffer(buf) || buf.length < 12) return false;
    if (ext === '.png') {
      return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
    }
    if (ext === '.jpg' || ext === '.jpeg') {
      return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    }
    if (ext === '.webp') {
      return buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP';
    }
    if (ext === '.svg') {
      const head = buf.subarray(0, Math.min(buf.length, 1024)).toString('utf8');
      return /<svg[\s>]/i.test(head);
    }
    return false;
  }

  const TEAM_LOGO_LIMITS = Object.freeze({
    maxBytes: 1024 * 1024, // 1 MB max per team/sponsor logo
    minWidth: 48,
    minHeight: 48,
    maxWidth: 1024,
    maxHeight: 1024,
    recMinPx: 256,
    recMaxPx: 512,
    maxAspectRatio: 4
  });

  function readImageDimensions(buf, ext) {
    if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
    const e = String(ext || '').toLowerCase();
    try {
      if (e === '.png') {
        if (buf.length >= 24 && buf.subarray(12, 16).toString('ascii') === 'IHDR') {
          const width = buf.readUInt32BE(16);
          const height = buf.readUInt32BE(20);
          if (width > 0 && height > 0) return { width, height, vector: false };
        }
        return null;
      }
      if (e === '.webp') {
        if (buf.length < 30 || buf.subarray(0, 4).toString('ascii') !== 'RIFF' || buf.subarray(8, 12).toString('ascii') !== 'WEBP') return null;
        const chunk = buf.subarray(12, 16).toString('ascii');
        if (chunk === 'VP8X' && buf.length >= 30) {
          const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
          const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
          if (width > 0 && height > 0) return { width, height, vector: false };
        } else if (chunk === 'VP8 ' && buf.length >= 30 && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) {
          const width = buf.readUInt16LE(26) & 0x3fff;
          const height = buf.readUInt16LE(28) & 0x3fff;
          if (width > 0 && height > 0) return { width, height, vector: false };
        } else if (chunk === 'VP8L' && buf.length >= 25 && buf[20] === 0x2f) {
          const bits = buf.readUInt32LE(21);
          const width = (bits & 0x3fff) + 1;
          const height = ((bits >>> 14) & 0x3fff) + 1;
          if (width > 0 && height > 0) return { width, height, vector: false };
        }
        return null;
      }
      if (e === '.jpg' || e === '.jpeg') {
        let pos = 2;
        while (pos + 9 < buf.length) {
          if (buf[pos] !== 0xff) { pos++; continue; }
          while (pos < buf.length && buf[pos] === 0xff) pos++;
          if (pos >= buf.length) break;
          const marker = buf[pos++];
          if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
          if (marker === 0xd9 || marker === 0xda) break;
          if (pos + 2 > buf.length) break;
          const segLen = buf.readUInt16BE(pos);
          if (segLen < 2 || pos + segLen > buf.length) break;
          const isSof = (marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf);
          if (isSof && pos + 7 <= buf.length) {
            const height = buf.readUInt16BE(pos + 3);
            const width = buf.readUInt16BE(pos + 5);
            if (width > 0 && height > 0) return { width, height, vector: false };
          }
          pos += segLen;
        }
        return null;
      }
      if (e === '.svg') {
        const head = buf.subarray(0, Math.min(buf.length, 4096)).toString('utf8');
        const svgTag = head.match(/<svg\b[^>]*>/i)?.[0] || '';
        const vb = svgTag.match(/\bviewBox\s*=\s*["']\s*[-+.\d]+\s+[-+.\d]+\s+([+.\d]+)\s+([+.\d]+)\s*["']/i);
        if (vb) {
          const w = Math.round(parseFloat(vb[1]));
          const h = Math.round(parseFloat(vb[2]));
          if (w > 0 && h > 0) return { width: w, height: h, vector: true };
        }
        const wm = svgTag.match(/\bwidth\s*=\s*["']\s*([.\d]+)(?:px)?\s*["']/i);
        const hm = svgTag.match(/\bheight\s*=\s*["']\s*([.\d]+)(?:px)?\s*["']/i);
        const w = wm ? Math.round(parseFloat(wm[1])) : 0;
        const h = hm ? Math.round(parseFloat(hm[1])) : 0;
        return { width: w, height: h, vector: true };
      }
    } catch {}
    return null;
  }

  function readFileHeadBytes(fp, maxLen = 65536) {
    let fd = null;
    try {
      fd = fs.openSync(fp, 'r');
      const st = fs.fstatSync(fd);
      const len = Math.min(st.size, maxLen);
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, 0);
      return buf;
    } catch {
      return null;
    } finally {
      if (fd !== null) { try { fs.closeSync(fd); } catch {} }
    }
  }

  function evaluateTeamLogoHealth(dims, sizeBytes) {
    if (sizeBytes > TEAM_LOGO_LIMITS.maxBytes) return 'warn-heavy';
    if (!dims || dims.vector) return 'ok';
    const { width, height } = dims;
    if (!width || !height) return 'ok';
    if (width < TEAM_LOGO_LIMITS.minWidth || height < TEAM_LOGO_LIMITS.minHeight) return 'warn-small';
    if (width > TEAM_LOGO_LIMITS.maxWidth || height > TEAM_LOGO_LIMITS.maxHeight) return 'warn-large';
    const ratio = width / height;
    if (ratio > TEAM_LOGO_LIMITS.maxAspectRatio || ratio < (1 / TEAM_LOGO_LIMITS.maxAspectRatio)) return 'warn-ratio';
    return 'ok';
  }

  function sanitizeSvgBuffer(buf) {
    const clean = buf.toString('utf8')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/javascript\s*:/gi, '');
    return Buffer.from(clean, 'utf8');
  }

  /**
   * Saves a base64 data URL image uploaded from the Control Panel into
   * data/avatars/, data/branding/, or data/assets/_custom/.
   */
  function saveUploadedImage({ kind, name, dataUrl, game }) {
    const m = String(dataUrl || '').match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$/i);
    if (!m) throw new Error('Invalid image format. Please upload PNG, JPG, WebP, or SVG.');
    const rawExt = m[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? '.jpg' : rawExt === 'svg+xml' ? '.svg' : `.${rawExt}`;
    let buf = Buffer.from(m[2], 'base64');
    if (buf.length < 12) throw new Error('Image file is empty or corrupted.');
    if (buf.length > 6 * 1024 * 1024) throw new Error('Image exceeds 6 MB limit.');
    if (!verifyImageMagic(buf, ext)) {
      throw new Error(`File signature does not match a valid ${ext.toUpperCase()} image.`);
    }
    if (ext === '.svg') buf = sanitizeSvgBuffer(buf);

    if (kind === 'avatar') {
      const slug = (norm(name || `player_${Date.now()}`).replace(/\s+/g, '_') || `player_${Date.now()}`).slice(0, 48);
      const fname = `${slug}_${Date.now().toString(36)}${ext}`;
      const fp = path.join(AVATARS_DIR, fname);
      fs.writeFileSync(fp, buf);
      return { url: `/media/avatars/${encodeURIComponent(fname)}`, filePath: fp };
    }

    if (kind === 'logo' || kind === 'branding') {
      const rawBase = String(name || '')
        .replace(/\.[^.]+$/, '')
        .replace(/^(brackets|results|vs|eventbar|tournament)[_-]*(event[_-]*)?logo$/i, '');
      const safeBase = norm(rawBase).replace(/\s+/g, '_').slice(0, 36);
      const fname = safeBase
        ? `custom_${safeBase}_${Date.now().toString(36)}${ext}`
        : `tournament_logo_${Date.now().toString(36)}${ext}`;
      const fp = path.join(BRANDING_DIR, fname);
      fs.writeFileSync(fp, buf);
      return { url: `/media/branding/${encodeURIComponent(fname)}`, filename: fname, filePath: fp };
    }

    if (kind === 'team-logo') {
      const tagNorm = normalizeSponsorTagKey(name || '');
      if (!tagNorm.compact || tagNorm.compact.length < 2) {
        throw new Error('Please enter a valid team/sponsor tag (at least 2 alphanumeric characters, e.g. UYU).');
      }
      if (buf.length > TEAM_LOGO_LIMITS.maxBytes) {
        const mb = (buf.length / (1024 * 1024)).toFixed(2);
        throw new Error(`Team logo exceeds the 1 MB limit (${mb} MB). Recommended: PNG, WebP, or SVG under 1 MB (256×256 to 512×512 px).`);
      }
      const dims = readImageDimensions(buf, ext);
      if (ext !== '.svg') {
        if (!dims || !dims.width || !dims.height) {
          throw new Error('Could not read logo pixel dimensions. Please upload a valid PNG, WebP, JPG, or SVG.');
        }
        if (dims.width < TEAM_LOGO_LIMITS.minWidth || dims.height < TEAM_LOGO_LIMITS.minHeight) {
          throw new Error(`Team logo is too small (${dims.width}×${dims.height} px). Minimum allowed is ${TEAM_LOGO_LIMITS.minWidth}×${TEAM_LOGO_LIMITS.minHeight} px (recommended: 256×256 to 512×512 px).`);
        }
        if (dims.width > TEAM_LOGO_LIMITS.maxWidth || dims.height > TEAM_LOGO_LIMITS.maxHeight) {
          throw new Error(`Team logo is too large (${dims.width}×${dims.height} px). Maximum allowed is ${TEAM_LOGO_LIMITS.maxWidth}×${TEAM_LOGO_LIMITS.maxHeight} px (recommended: 256×256 to 512×512 px).`);
        }
      }
      const health = evaluateTeamLogoHealth(dims, buf.length);
      const slug = tagNorm.slug.slice(0, 36);
      const fname = `team_${slug}${ext}`;
      const fp = path.join(BRANDING_DIR, fname);
      writeFileAtomic(fp, buf);
      for (const oldExt of ['.png', '.jpg', '.jpeg', '.webp', '.svg']) {
        if (oldExt === ext) continue;
        const oldFp = path.join(BRANDING_DIR, `team_${slug}${oldExt}`);
        if (fs.existsSync(oldFp)) { try { fs.unlinkSync(oldFp); } catch {} }
      }
      const displayTag = String(name || slug).trim().replace(/^[\[\(\{\s]+|[\]\)\}\s|\/.,:;]+$/g, '').slice(0, 24) || slug.toUpperCase();
      return {
        url: `/media/branding/${encodeURIComponent(fname)}?v=${Date.now()}`,
        filename: fname,
        tag: tagNorm.compact,
        name: displayTag,
        label: displayTag,
        width: dims?.width || 0,
        height: dims?.height || 0,
        vector: Boolean(dims?.vector),
        size: buf.length,
        health,
        limits: TEAM_LOGO_LIMITS,
        filePath: fp
      };
    }

    if (kind === 'character') {
      const g = safeSeg(game || 'tekken8');
      const displayName = String(name || '').trim().slice(0, 64);
      if (isCustomPackId(g)) {
        return saveCharacterToCustomPack({ packId: g, name: displayName, dataUrl, overwrite: true });
      }
      const slug = norm(displayName).replace(/\s+/g, '_').slice(0, 56);
      if (!slug) throw new Error('Select or enter a character name first.');
      const fname = `${g}__${slug}${ext}`;
      const fp = path.join(CUSTOM_CHAR_DIR, fname);
      writeFileAtomic(fp, buf);
      // Remove any older extension for the same game+character after atomic write succeeds
      for (const oldExt of ALLOWED_CHAR_EXTS) {
        if (oldExt === ext) continue;
        const oldFp = path.join(CUSTOM_CHAR_DIR, `${g}__${slug}${oldExt}`);
        if (fs.existsSync(oldFp)) { try { fs.unlinkSync(oldFp); } catch {} }
      }
      const now = Date.now();
      const entries = readCustomCharManifest();
      entries[`${g}__${slug}`] = { game: g, slug, name: displayName, filename: fname, updatedAt: now };
      writeCustomCharManifest(entries);
      return {
        url: `/media/custom/${encodeURIComponent(fname)}?v=${now}`,
        filename: fname,
        name: displayName,
        slug,
        filePath: fp
      };
    }

    if (kind === 'vs-art') {
      const cleanBase = cleanDisplayNameFromFilename(name || 'vs_art');
      const safeBase = (norm(cleanBase).replace(/\s+/g, '_') || 'vs_art').slice(0, 40);
      const fname = `vsart_${safeBase}_${Date.now().toString(36)}${ext}`;
      const fp = path.join(VS_CUSTOM_DIR, fname);
      writeFileAtomic(fp, buf);
      return {
        url: `/media/vs-art/${encodeURIComponent(fname)}`,
        filename: fname,
        label: cleanBase,
        filePath: fp
      };
    }

    throw new Error(`Unsupported upload kind: ${kind}`);
  }

  /**
   * Downloads and caches an official tournament/event logo from Start.gg / Challonge
   * into data/branding/ so VS Splash & 1920x1080 PNG export work 100% offline with zero CORS taint.
   */
  async function cacheRemoteBrandingLogo(remoteUrl, slugHint = 'event') {
    const raw = String(remoteUrl || '').trim();
    if (!raw) return null;
    if (raw.startsWith('/media/') || raw.startsWith('data:image/')) {
      return { url: raw };
    }
    if (!isAllowedRemoteImageUrl(raw)) {
      return null;
    }

    const fetched = await safeFetchBuffer(raw, {
      isAllowedUrl: isAllowedRemoteImageUrl,
      maxBytes: 10 * 1024 * 1024,
      timeoutMs: 8000,
      headers: { 'User-Agent': 'FGC-Open-Scorebars/3.4' }
    });
    if (!fetched.ok || !fetched.buffer) return null;
    const ct = (fetched.headers?.get('content-type') || '').toLowerCase();
    if (!ct.startsWith('image/')) return null;
    let buf = fetched.buffer;
    if (buf.length < 12 || buf.length > 10 * 1024 * 1024) return null;

    const ext =
      ct.includes('png') ? '.png' :
      ct.includes('webp') ? '.webp' :
      ct.includes('svg') ? '.svg' : '.jpg';
    if (!verifyImageMagic(buf, ext)) return null;
    if (ext === '.svg') buf = sanitizeSvgBuffer(buf);
    const safeSlug = (norm(slugHint || 'event').replace(/\s+/g, '_') || 'event').slice(0, 48);
    const fname = `event_${safeSlug}${ext}`;
    const fp = path.join(BRANDING_DIR, fname);
    writeFileAtomic(fp, buf);
    // Clean older extensions for same tournament slug after atomic write succeeds
    for (const oldExt of ['.png', '.jpg', '.jpeg', '.webp', '.svg']) {
      if (oldExt === ext) continue;
      const oldFp = path.join(BRANDING_DIR, `event_${safeSlug}${oldExt}`);
      if (fs.existsSync(oldFp)) { try { fs.unlinkSync(oldFp); } catch {} }
    }
    return { url: `/media/branding/${encodeURIComponent(fname)}?v=${Date.now()}`, filePath: fp };
  }

  function formatBrandingLogoLabel(filename) {
    const stem = String(filename || '').replace(/\.[^.]+$/, '');
    let cleaned = stem
      .replace(/^event_tournament_/i, '')
      .replace(/^event_/i, '')
      .replace(/^custom_/i, '')
      .replace(/^tournament_logo_/i, 'Custom Logo ')
      .replace(/_[a-z0-9]{6,9}$/i, (m) => (/^custom_/i.test(stem) ? '' : m))
      .replace(/[_-]+/g, ' ')
      .trim();
    if (!cleaned) cleaned = stem || 'Event Logo';
    return cleaned.replace(/\b[a-z]/g, ch => ch.toUpperCase());
  }

  function listBrandingLogos() {
    const allowedExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg']);
    if (!fs.existsSync(BRANDING_DIR)) return [];
    const items = [];
    for (const entry of fs.readdirSync(BRANDING_DIR, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const fname = entry.name;
      if (fname.startsWith('.') || fname.endsWith('.tmp') || fname.endsWith('.json')) continue;
      const ext = path.extname(fname).toLowerCase();
      if (!allowedExts.has(ext)) continue;
      const fp = path.join(BRANDING_DIR, fname);
      try {
        const st = fs.statSync(fp);
        items.push({
          filename: fname,
          url: `/media/branding/${encodeURIComponent(fname)}`,
          label: formatBrandingLogoLabel(fname),
          source: /^event_/i.test(fname) ? 'tournament' : 'custom',
          ext: ext.slice(1).toUpperCase(),
          size: st.size,
          mtime: Math.round(st.mtimeMs)
        });
      } catch { }
    }
    return items.sort((a, b) => b.mtime - a.mtime);
  }

  function normalizeSponsorTagKey(raw) {
    const cleaned = String(raw || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/^[\[\(\{<«"'`.\-_|\/\\\s]+|[\]\)\}>»"'`.\-_|\/\\\s]+$/g, '')
      .trim();
    const slug = cleaned.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
    const compact = cleaned.replace(/[^a-z0-9]+/g, '');
    return { compact, slug };
  }

  function extractBrandingTagMeta(filename) {
    const stem = String(filename || '').replace(/\.[^.]+$/, '');
    if (!stem) return null;
    // Never hijack cached tournament event logos or unnamed generic tournament uploads
    if (/^event_/i.test(stem) || /^tournament_logo_/i.test(stem)) return null;

    let priority = 2;
    let explicit = false;
    let rawTag = stem;
    if (/^team_/i.test(stem)) {
      rawTag = stem.slice(5);
      priority = 3;
      explicit = true;
    } else if (/^sponsor_/i.test(stem)) {
      rawTag = stem.slice(8);
      priority = 3;
      explicit = true;
    } else if (/^custom_/i.test(stem)) {
      rawTag = stem.slice(7).replace(/_[a-z0-9]{6,10}$/i, '');
      priority = 1;
    }
    const normKey = normalizeSponsorTagKey(rawTag);
    if (!normKey.compact || normKey.compact.length < 2) return null;
    const displayTag = rawTag.replace(/[_-]+/g, ' ').trim().toUpperCase();
    return {
      compact: normKey.compact,
      slug: normKey.slug,
      displayTag: displayTag || normKey.compact.toUpperCase(),
      priority,
      explicit
    };
  }

  function listTeamSponsorLogos() {
    const allowedExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg']);
    if (!fs.existsSync(BRANDING_DIR)) return { logos: [], map: {}, version: 0, limits: TEAM_LOGO_LIMITS };
    const entries = [];
    let maxMtime = 0;
    for (const entry of fs.readdirSync(BRANDING_DIR, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const fname = entry.name;
      if (fname.startsWith('.') || fname.endsWith('.tmp') || fname.endsWith('.json')) continue;
      const ext = path.extname(fname).toLowerCase();
      if (!allowedExts.has(ext)) continue;
      const meta = extractBrandingTagMeta(fname);
      if (!meta) continue;
      const fp = path.join(BRANDING_DIR, fname);
      try {
        const st = fs.statSync(fp);
        const mtime = Math.round(st.mtimeMs);
        if (mtime > maxMtime) maxMtime = mtime;
        const headBuf = readFileHeadBytes(fp, 65536);
        const dims = headBuf ? readImageDimensions(headBuf, ext) : null;
        const health = evaluateTeamLogoHealth(dims, st.size);
        entries.push({
          filename: fname,
          url: `/media/branding/${encodeURIComponent(fname)}?v=${mtime}`,
          tag: meta.compact,
          slug: meta.slug,
          displayTag: meta.displayTag,
          label: meta.displayTag,
          explicit: meta.explicit,
          priority: meta.priority,
          ext: ext.slice(1).toUpperCase(),
          size: st.size,
          width: dims?.width || 0,
          height: dims?.height || 0,
          vector: Boolean(dims?.vector),
          health,
          mtime
        });
      } catch {}
    }
    entries.sort((a, b) => (b.priority - a.priority) || (b.mtime - a.mtime));
    const map = {};
    const dedupLogos = [];
    for (const item of entries) {
      if (!map[item.tag]) {
        map[item.tag] = {
          url: item.url,
          tag: item.tag,
          displayTag: item.displayTag,
          filename: item.filename,
          explicit: item.explicit,
          width: item.width,
          height: item.height,
          vector: item.vector,
          size: item.size,
          health: item.health,
          mtime: item.mtime
        };
        dedupLogos.push(item);
      }
      if (item.slug && item.slug !== item.tag && !map[item.slug]) {
        map[item.slug] = map[item.tag];
      }
    }
    return { logos: dedupLogos, map, version: maxMtime, limits: TEAM_LOGO_LIMITS };
  }

  function renameTeamSponsorLogo(filename, newTag) {
    const srcFp = resolveMediaFile('branding', filename);
    if (!srcFp) throw new Error('Logo file not found or invalid filename.');
    const curBase = path.basename(srcFp);
    const curStem = curBase.replace(/\.[^.]+$/, '');
    if (/^event_/i.test(curStem) || /^tournament_logo_/i.test(curStem)) {
      throw new Error('Event logos cannot be renamed as team tags.');
    }
    const ext = path.extname(curBase).toLowerCase();
    const allowedExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg']);
    if (!allowedExts.has(ext)) {
      throw new Error('Unsupported logo file extension.');
    }
    const tagNorm = normalizeSponsorTagKey(newTag || '');
    if (!tagNorm.compact || tagNorm.compact.length < 2) {
      throw new Error('Please enter a valid team/sponsor tag (at least 2 alphanumeric characters, e.g. UYU).');
    }
    const slug = tagNorm.slug.slice(0, 36);
    const nextFname = `team_${slug}${ext}`;
    const destFp = path.join(BRANDING_DIR, nextFname);
    const displayTag = String(newTag || slug).trim().replace(/^[\[\(\{\s]+|[\]\)\}\s|\/.,:;]+$/g, '').slice(0, 24).toUpperCase() || slug.toUpperCase();

    if (curBase.toLowerCase() !== nextFname.toLowerCase()) {
      for (const checkExt of allowedExts) {
        const collisionName = `team_${slug}${checkExt}`;
        const collisionFp = path.join(BRANDING_DIR, collisionName);
        if (collisionName.toLowerCase() !== curBase.toLowerCase() && fs.existsSync(collisionFp)) {
          throw new Error(`A team logo for tag "${displayTag}" already exists. Delete it first or choose another tag.`);
        }
      }
      fs.renameSync(srcFp, destFp);
    }
    const now = new Date();
    try { fs.utimesSync(destFp, now, now); } catch {}
    return {
      ok: true,
      oldFilename: curBase,
      filename: nextFname,
      tag: tagNorm.compact,
      slug,
      displayTag,
      url: `/media/branding/${encodeURIComponent(nextFname)}?v=${Date.now()}`
    };
  }

  function deleteBrandingLogo(filename) {
    const fp = resolveMediaFile('branding', filename);
    if (!fp) throw new Error('Logo file not found or invalid filename.');
    fs.unlinkSync(fp);
    return { ok: true, filename: path.basename(fp) };
  }

  function listVsCustomImages() {
    const allowedExts = new Set(ALLOWED_CHAR_EXTS);
    if (!fs.existsSync(VS_CUSTOM_DIR)) return [];
    const items = [];
    for (const entry of fs.readdirSync(VS_CUSTOM_DIR, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const fname = entry.name;
      if (fname.startsWith('.') || fname.endsWith('.tmp') || fname.endsWith('.json')) continue;
      const ext = path.extname(fname).toLowerCase();
      if (!allowedExts.has(ext)) continue;
      const fp = path.join(VS_CUSTOM_DIR, fname);
      try {
        const st = fs.statSync(fp);
        const labelBase = fname.replace(/^vsart_/i, '').replace(/_[a-z0-9]{6,10}(?=\.[^.]+$)/i, '');
        items.push({
          filename: fname,
          url: `/media/vs-art/${encodeURIComponent(fname)}`,
          label: cleanDisplayNameFromFilename(labelBase),
          ext: ext.slice(1).toUpperCase(),
          size: st.size,
          mtime: Math.round(st.mtimeMs)
        });
      } catch {}
    }
    return items.sort((a, b) => b.mtime - a.mtime);
  }

  function deleteVsCustomImage(filename) {
    const fp = resolveMediaFile('vs-art', filename);
    if (!fp) throw new Error('VS image file not found or invalid filename.');
    fs.unlinkSync(fp);
    return { ok: true, filename: path.basename(fp) };
  }

  function resolveMediaFile(kind, filename) {
    let decoded = '';
    try { decoded = decodeURIComponent(String(filename || '')); } catch { return null; }
    const cleanName = path.basename(decoded);
    if (!cleanName || cleanName !== decoded || cleanName.includes('..') || cleanName.endsWith('.json')) return null;
    const baseDir =
      kind === 'avatars' ? AVATARS_DIR :
      kind === 'branding' ? BRANDING_DIR :
      kind === 'custom' ? CUSTOM_CHAR_DIR :
      kind === 'vs-art' ? VS_CUSTOM_DIR : null;
    if (!baseDir) return null;
    const resolvedBase = path.resolve(baseDir);
    const fp = path.resolve(resolvedBase, cleanName);
    if (!fp.startsWith(resolvedBase + path.sep) || !fs.existsSync(fp)) return null;
    return fp;
  }

  async function getGameMeta(gameId = 'tekken8') {
    const g = safeSeg(gameId || 'tekken8');
    if (isCustomPackId(g)) {
      const packs = readCustomPacksIndex();
      const pack = packs[g];
      if (!pack) throw new Error(`Custom Pack not found: ${g}`);
      const characters = Object.values(pack.characters || {})
        .map(c => ({ name: c.name, shortName: c.name, codename: c.slug, custom: true }))
        .sort((a, b) => a.name.localeCompare(b.name));
      return {
        game: g,
        name: pack.name,
        isCustomPack: true,
        characters,
        variants: [],
        stages: [],
        presetColors: []
      };
    }
    const baseFile = path.join(ASSETS_DIR, g, 'base_config.json');
    const baseCfg = await fetchRemoteJson(`games/${g}/base_files/config.json`, baseFile);
    const characters = Object.entries(baseCfg.character_to_codename || {})
      .filter(([name]) => name.toLowerCase() !== 'random')
      .map(([name, meta]) => ({ name, shortName: meta?.smashgg_name || name, codename: meta?.codename || '' }))
      .filter(c => c.codename);
    const seen = new Set(characters.map(c => norm(c.name).replace(/\s+/g, '_')));
    for (const cc of listCustomCharsForGame(g)) {
      if (!seen.has(cc.slug)) {
        seen.add(cc.slug);
        characters.push({ name: cc.name, shortName: cc.name, codename: cc.slug, custom: true });
      }
    }
    characters.sort((a, b) => a.name.localeCompare(b.name));
    let variants = Object.entries(baseCfg.variant_to_codename || {})
      .map(([name, meta]) => ({ name, codename: meta?.codename || '' }))
      .filter(v => v.codename);
    if (!variants.length && FEATURED_GAMES.find(x => x.id === g)?.packs?.includes('support')) {
      try {
        const { packCfg: supCfg } = await getGameConfigs(g, 'support');
        variants = buildSupportRosterEntries(g, baseCfg, supCfg)
          .map(s => ({ name: s.name, codename: s.codename }));
      } catch {}
    }
    const stages = Object.entries(baseCfg.stage_to_codename || {})
      .map(([name, meta]) => ({ name, codename: meta?.codename || '' }))
      .filter(s => s.codename)
      .sort((a, b) => a.name.localeCompare(b.name));
    return {
      game: g,
      name: baseCfg.name || g.toUpperCase(),
      characters,
      variants,
      stages,
      presetColors: baseCfg.preset_colors || []
    };
  }

  /**
   * Resolves & caches a compact sub-asset icon (SSBU stock head icon, 2XKO Fuse icon,
   * Fatal Fury CotW Control Style icon, or SSBU stage icon) inside data/assets/<game>/<bucket>/.
   */
  async function ensureSubAssetIcon(kind, gameId, queryName, skinIdx = 0) {
    const g = safeSeg(gameId || 'ssbu');
    const q = norm(queryName);
    if (!q) return null;

    const baseFile = path.join(ASSETS_DIR, g, 'base_config.json');
    const baseCfg = await fetchRemoteJson(`games/${g}/base_files/config.json`, baseFile);

    let remoteFolder = '';
    let localBucket = '';
    let cfgRelPath = '';
    let codename = '';
    let useSkin = false;

    if (kind === 'stock') {
      const matched = matchCharacterEntry(baseCfg, queryName);
      if (!matched?.codename) return null;
      codename = matched.codename;
      remoteFolder = `games/${g}/base_files/icon`;
      cfgRelPath = `games/${g}/base_files/icon/config.json`;
      localBucket = 'stock_icon';
      useSkin = true;
    } else if (kind === 'variant') {
      const vMap = baseCfg.variant_to_codename || {};
      for (const [vName, meta] of Object.entries(vMap)) {
        if (norm(vName) === q || norm(meta?.codename) === q || norm(vName).includes(q) || q.includes(norm(vName))) {
          codename = meta?.codename || '';
          break;
        }
      }
      if (!codename) return null;
      remoteFolder = `games/${g}/variant_icon`;
      cfgRelPath = `games/${g}/variant_icon/config.json`;
      localBucket = 'variant_icon';
    } else if (kind === 'stage') {
      const sMap = baseCfg.stage_to_codename || {};
      for (const [sName, meta] of Object.entries(sMap)) {
        if (norm(sName) === q || norm(meta?.codename) === q || norm(sName).includes(q) || q.includes(norm(sName))) {
          codename = meta?.codename || '';
          break;
        }
      }
      if (!codename) return null;
      remoteFolder = `games/${g}/stage_icon`;
      cfgRelPath = `games/${g}/stage_icon/config.json`;
      localBucket = 'stage_icon';
    } else {
      return null;
    }

    const cfgLocal = path.join(ASSETS_DIR, g, `${localBucket}_config.json`);
    const subCfg = await fetchRemoteJson(cfgRelPath, cfgLocal).catch(() => ({ prefix: '', postfix: '' }));
    const prefix = subCfg?.prefix || '';
    const postfix = subCfg?.postfix || '';
    const skinPadded = String(skinIdx).padStart(2, '0');
    const candidates = useSkin
      ? [`${prefix}${codename}${postfix}${skinPadded}.png`, `${prefix}${codename}${postfix}${skinIdx}.png`]
      : [`${prefix}${codename}${postfix}.png`];

    const bucketDir = path.join(ASSETS_DIR, g, localBucket);
    fs.mkdirSync(bucketDir, { recursive: true });
    for (const cand of candidates) {
      const lp = path.join(bucketDir, cand);
      if (fs.existsSync(lp) && fs.statSync(lp).size > 100) {
        return { filePath: lp, codename, filename: cand };
      }
    }

    const flightKey = `sub/${g}/${localBucket}/${candidates[0]}`;
    if (inFlightRenders.has(flightKey)) return inFlightRenders.get(flightKey);
    const task = (async () => {
      for (const filename of candidates) {
        const remoteUrl = `${RAW_BASE}/${remoteFolder}/${encodeURIComponent(filename)}`;
        const res = await fetch(remoteUrl, {
          headers: { 'User-Agent': 'FGC-Open-Scorebars/1.1' },
          signal: AbortSignal.timeout(10000)
        });
        if (!res.ok) continue;
        const buf = Buffer.from(await res.arrayBuffer());
        const localPath = path.join(bucketDir, filename);
        const tmp = `${localPath}.${process.pid}.${Date.now()}.tmp`;
        fs.writeFileSync(tmp, buf);
        fs.renameSync(tmp, localPath);
        return { filePath: localPath, codename, filename };
      }
      if (useSkin && skinIdx !== 0) return ensureSubAssetIcon(kind, g, queryName, 0);
      return null;
    })();
    inFlightRenders.set(flightKey, task);
    try {
      return await task;
    } finally {
      inFlightRenders.delete(flightKey);
    }
  }

  // Deterministic server-side PNG alpha-bounds optical centering (immune to browser canvas farbling / load races)
  const opticalShiftCache = new Map();
  function computePngOpticalShift(filePath) {
    if (!filePath || !fs.existsSync(filePath)) return { ok: false, ratio: null };
    try {
      const st = fs.statSync(filePath);
      if (!st.isFile() || st.size < 33 || st.size > 32 * 1024 * 1024) return { ok: false, ratio: null };
      const cacheKey = `${filePath}|${st.mtimeMs}|${st.size}`;
      if (opticalShiftCache.has(cacheKey)) return opticalShiftCache.get(cacheKey);

      const buf = fs.readFileSync(filePath);
      // Verify PNG magic header
      if (
        buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4E || buf[3] !== 0x47 ||
        buf[4] !== 0x0D || buf[5] !== 0x0A || buf[6] !== 0x1A || buf[7] !== 0x0A
      ) {
        return { ok: false, ratio: null };
      }
      const w = buf.readUInt32BE(16);
      const h = buf.readUInt32BE(20);
      const bitDepth = buf[24];
      const colorType = buf[25];
      const interlace = buf[28];
      if (w < 8 || h < 8 || w > 8192 || h > 8192 || bitDepth !== 8 || interlace !== 0) {
        return { ok: false, ratio: null };
      }
      // Only alpha-bearing formats (RGBA=6, Gray+Alpha=4, Palette+tRNS=3) can have asymmetric transparent margins
      if (colorType !== 6 && colorType !== 4 && colorType !== 3) {
        const res = { ok: true, ratio: 0, width: w, height: h };
        opticalShiftCache.set(cacheKey, res);
        return res;
      }

      let off = 8;
      const idats = [];
      let trns = null;
      while (off + 12 <= buf.length) {
        const len = buf.readUInt32BE(off);
        const type = buf.subarray(off + 4, off + 8).toString('ascii');
        const dataStart = off + 8;
        const dataEnd = dataStart + len;
        if (dataEnd > buf.length) break;
        if (type === 'IDAT') idats.push(buf.subarray(dataStart, dataEnd));
        else if (type === 'tRNS') trns = buf.subarray(dataStart, dataEnd);
        else if (type === 'IEND') break;
        off = dataEnd + 4;
      }
      if (!idats.length || (colorType === 3 && !trns)) {
        const res = { ok: true, ratio: 0, width: w, height: h };
        opticalShiftCache.set(cacheKey, res);
        return res;
      }

      const raw = zlib.inflateSync(Buffer.concat(idats));
      const bpp = colorType === 6 ? 4 : (colorType === 4 ? 2 : 1);
      const stride = w * bpp;
      if (raw.length < (stride + 1) * h) return { ok: false, ratio: null };

      const prev = Buffer.alloc(stride);
      const cur = Buffer.alloc(stride);
      const yMax = Math.max(8, Math.floor(h * 0.78));
      let minX = w;
      let maxX = -1;
      let pos = 0;

      for (let y = 0; y < yMax; y++) {
        const ft = raw[pos++];
        for (let i = 0; i < stride; i++) {
          const x = raw[pos++];
          const a = i >= bpp ? cur[i - bpp] : 0;
          const b = prev[i];
          const c = i >= bpp ? prev[i - bpp] : 0;
          let v = x;
          if (ft === 1) v = (x + a) & 255;
          else if (ft === 2) v = (x + b) & 255;
          else if (ft === 3) v = (x + ((a + b) >> 1)) & 255;
          else if (ft === 4) {
            const p = a + b - c;
            const pa = Math.abs(p - a);
            const pb = Math.abs(p - b);
            const pc = Math.abs(p - c);
            const pr = (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
            v = (x + pr) & 255;
          }
          cur[i] = v;
        }
        if (colorType === 6) {
          for (let x = 0; x < w; x++) {
            if (cur[x * 4 + 3] > 28) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
            }
          }
        } else if (colorType === 4) {
          for (let x = 0; x < w; x++) {
            if (cur[x * 2 + 1] > 28) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
            }
          }
        } else if (colorType === 3) {
          const tLen = trns.length;
          for (let x = 0; x < w; x++) {
            const idx = cur[x];
            const alpha = idx < tLen ? trns[idx] : 255;
            if (alpha > 28) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
            }
          }
        }
        cur.copy(prev);
      }

      let ratio = 0;
      if (maxX > minX) {
        const delta = 0.5 - ((minX + maxX) / 2) / w;
        if (Math.abs(delta) > 0.03) {
          ratio = Math.max(-0.35, Math.min(0.35, Number(delta.toFixed(4))));
        }
      }
      const res = { ok: true, ratio, width: w, height: h };
      if (opticalShiftCache.size > 400) opticalShiftCache.clear();
      opticalShiftCache.set(cacheKey, res);
      return res;
    } catch {
      return { ok: false, ratio: null };
    }
  }

  function resolveGame(input = {}) {
    const idx = remoteCatalogCache || readJsonFile(INDEX_CACHE_FILE) || null;
    const customs = listCustomPacks();
    return resolveGameFromTournament(input, idx, customs);
  }

  return {
    listGames,
    resolveGameFromTournament: resolveGame,
    listCustomPacks,
    createCustomPack,
    renameCustomPack,
    deleteCustomPack,
    saveCharacterToCustomPack,
    deleteCustomPackCharacter,
    listCustomCharsForGame,
    deleteCustomCharacter,
    bulkImportCharacters,
    getRoster,
    getGameMeta,
    ensureCharacterRender,
    ensureSubAssetIcon,
    startPackDownload,
    getDownloadStatus,
    clearPackCache,
    saveUploadedImage,
    cacheRemoteBrandingLogo,
    listBrandingLogos,
    listTeamSponsorLogos,
    renameTeamSponsorLogo,
    deleteBrandingLogo,
    listVsCustomImages,
    deleteVsCustomImage,
    resolveMediaFile,
    computePngOpticalShift
  };
}
