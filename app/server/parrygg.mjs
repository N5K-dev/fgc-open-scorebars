// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Native Zero-Dependency Parry.gg Integration (gRPC-Web + Protobuf)
 *
 * Implements Parry.gg's official public gRPC-Web API (https://grpcweb.parry.gg) directly
 * using Node.js 18+ built-in fetch + spec-exact Protobuf wire encoding/decoding derived
 * from https://github.com/parry-gg/protos — zero npm packages required!
 *
 * Capabilities:
 *  - Public read access (works WITHOUT an API key for public tournaments, or WITH X-API-KEY for private/link-only!)
 *  - Parse any parry.gg URL or slug (e.g. https://parry.gg/my-tournament or https://parry.gg/my-tournament/tekken-8)
 *  - Fetch Tournament metadata, Event logo, Events list, Phases, Brackets, Matches, Entrants, Seeding, Stream Queue & Placements
 *  - Auto-map player locations (country/state/city) to FGC Open Scorebars flags + sponsors + avatars + pronouns
 *  - Report live/final match results via MatchService/SetMatchResult (requires X-API-KEY with Reporter/Admin permission)
 *  - Outputs the exact same unified normalized snapshot contract as Start.gg & Challonge!
 */

import {
  cleanSeedNum,
  computeUpsetInfo,
  mapLocationToFlags,
  consolidateTournamentEntrants,
  annotatePhaseRoles,
  computeTournamentLifecycle,
  buildBracketTreeFromSets,
  buildTop8BracketFromSets,
  normalizeCompetitionFormat,
  reconcilePoolsAndBracketProvenance,
  selectMainFinalsPhase,
  selectPoolsPhase,
  normalizeBracketCut
} from './tournaments.mjs';

const PARRYGG_GRPCWEB_BASE = 'https://grpcweb.parry.gg';

/* =========================================================================
   1. ZERO-DEPENDENCY PROTOBUF WIRE ENCODER / DECODER & GRPC-WEB CLIENT
   ========================================================================= */
function encodeVarint(num) {
  let n = BigInt.asUintN(64, BigInt(Math.trunc(Number(num) || 0)));
  const out = [];
  while (n >= 0x80n) {
    out.push(Number((n & 0x7fn) | 0x80n));
    n >>= 7n;
  }
  out.push(Number(n));
  return Buffer.from(out);
}

function pbTag(fieldNum, wireType) {
  return encodeVarint((fieldNum << 3) | wireType);
}

function pbVarint(fieldNum, val) {
  return Buffer.concat([pbTag(fieldNum, 0), encodeVarint(val)]);
}

function pbDouble(fieldNum, val) {
  const b = Buffer.alloc(8);
  b.writeDoubleLE(Number(val) || 0, 0);
  return Buffer.concat([pbTag(fieldNum, 1), b]);
}

function pbBytes(fieldNum, buf) {
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
  return Buffer.concat([pbTag(fieldNum, 2), encodeVarint(b.length), b]);
}

function pbString(fieldNum, str) {
  const s = String(str ?? '');
  if (!s) return Buffer.alloc(0);
  return pbBytes(fieldNum, Buffer.from(s, 'utf8'));
}

function decodeVarint(buf, offset) {
  let result = 0n;
  let shift = 0n;
  let pos = offset;
  while (pos < buf.length) {
    const byte = buf[pos++];
    result |= BigInt(byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) break;
    shift += 7n;
    if (shift > 70n) throw new Error('Malformed protobuf varint');
  }
  // Convert 64-bit unsigned into signed JS number when safe (handles negative int32 round numbers too!)
  const signed32 = BigInt.asIntN(32, result);
  const num = result <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(result) : Number(signed32);
  return { value: num, signed32: Number(signed32), next: pos };
}

/** Decode any protobuf message into Map<fieldNum, Array<{wt, val, signed32}>> */
function decodePbMessage(buf) {
  const fields = new Map();
  let pos = 0;
  while (pos < buf.length) {
    const tag = decodeVarint(buf, pos);
    pos = tag.next;
    const fieldNum = tag.value >>> 3;
    const wt = tag.value & 7;
    if (!fieldNum) break;
    let entry;
    if (wt === 0) {
      const v = decodeVarint(buf, pos);
      pos = v.next;
      entry = { wt, val: v.value, signed32: v.signed32 };
    } else if (wt === 1) {
      if (pos + 8 > buf.length) break;
      entry = { wt, val: buf.readDoubleLE(pos), raw: buf.subarray(pos, pos + 8) };
      pos += 8;
    } else if (wt === 2) {
      const len = decodeVarint(buf, pos);
      pos = len.next;
      const end = Math.min(buf.length, pos + Math.max(0, len.value));
      entry = { wt, val: buf.subarray(pos, end) };
      pos = end;
    } else if (wt === 5) {
      if (pos + 4 > buf.length) break;
      entry = { wt, val: buf.readFloatLE(pos), raw: buf.subarray(pos, pos + 4) };
      pos += 4;
    } else {
      break;
    }
    let arr = fields.get(fieldNum);
    if (!arr) { arr = []; fields.set(fieldNum, arr); }
    arr.push(entry);
  }
  return fields;
}

const pbGetStr = (m, f) => {
  const arr = m.get(f);
  if (!arr || !arr.length) return '';
  const last = arr[arr.length - 1];
  return Buffer.isBuffer(last.val) ? last.val.toString('utf8') : '';
};
const pbGetInt = (m, f, def = 0) => {
  const arr = m.get(f);
  if (!arr || !arr.length) return def;
  const last = arr[arr.length - 1];
  return typeof last.signed32 === 'number' ? last.signed32 : Number(last.val ?? def);
};
const pbGetBool = (m, f, def = false) => pbGetInt(m, f, def ? 1 : 0) !== 0;
const pbGetDouble = (m, f, def = 0) => {
  const arr = m.get(f);
  if (!arr || !arr.length) return def;
  return Number(arr[arr.length - 1].val ?? def);
};
const pbGetMsg = (m, f) => {
  const arr = m.get(f);
  if (!arr || !arr.length) return null;
  const last = arr[arr.length - 1];
  return Buffer.isBuffer(last.val) ? decodePbMessage(last.val) : null;
};
const pbGetMsgs = (m, f) => {
  const arr = m.get(f);
  if (!arr || !arr.length) return [];
  return arr.filter(x => Buffer.isBuffer(x.val)).map(x => decodePbMessage(x.val));
};

/** Call any Parry.gg gRPC-Web unary method over standard HTTPS POST */
async function callParryRpc(service, method, reqBuf, apiKey = '') {
  const payload = Buffer.isBuffer(reqBuf) ? reqBuf : Buffer.alloc(0);
  const frame = Buffer.alloc(5 + payload.length);
  frame[0] = 0x00;
  frame.writeUInt32BE(payload.length, 1);
  payload.copy(frame, 5);

  const headers = {
    'Content-Type': 'application/grpc-web+proto',
    'Accept': 'application/grpc-web+proto',
    'X-Grpc-Web': '1',
    'User-Agent': 'FGC-Open-Scorebars/3.0'
  };
  const key = String(apiKey || '').trim();
  if (key) headers['X-API-KEY'] = key;

  const url = `${PARRYGG_GRPCWEB_BASE}/parrygg.services.${service}/${method}`;
  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: frame,
    signal: AbortSignal.timeout(18000)
  });

  const raw = Buffer.from(await res.arrayBuffer());
  let msgPayload = Buffer.alloc(0);
  const trailers = {};

  // Parse HTTP headers for grpc-status first (some errors return trailers as HTTP headers)
  const hdrStatus = res.headers.get('grpc-status');
  const hdrMsg = res.headers.get('grpc-message');
  if (hdrStatus !== null) trailers['grpc-status'] = hdrStatus;
  if (hdrMsg !== null) trailers['grpc-message'] = decodeURIComponent(hdrMsg);

  // Parse gRPC-Web length-prefixed frames (0x00 = data, 0x80 = trailers)
  let off = 0;
  while (off + 5 <= raw.length) {
    const flags = raw[off];
    const len = raw.readUInt32BE(off + 1);
    off += 5;
    if (off + len > raw.length) break;
    const chunk = raw.subarray(off, off + len);
    off += len;
    if ((flags & 0x80) === 0x80) {
      const txt = chunk.toString('utf8');
      for (const line of txt.split(/\r?\n/)) {
        const idx = line.indexOf(':');
        if (idx > 0) {
          const k = line.slice(0, idx).trim().toLowerCase();
          let v = line.slice(idx + 1).trim();
          if (k === 'grpc-message') {
            try { v = decodeURIComponent(v); } catch { }
          }
          trailers[k] = v;
        }
      }
    } else if (flags === 0x00) {
      msgPayload = msgPayload.length ? Buffer.concat([msgPayload, chunk]) : chunk;
    }
  }

  const grpcStatus = trailers['grpc-status'] !== undefined ? Number(trailers['grpc-status']) : (res.ok ? 0 : 2);
  if (!res.ok || grpcStatus !== 0) {
    const gMsg = trailers['grpc-message'] || `HTTP ${res.status} / gRPC status ${grpcStatus}`;
    if (grpcStatus === 5) throw new Error(`Parry.gg tournament or resource not found (${gMsg}). Check the URL or slug.`);
    if (grpcStatus === 16 || grpcStatus === 7) {
      throw new Error(`Parry.gg authentication/permission error (${gMsg}). Check your X-API-KEY in Parry.gg profile settings.`);
    }
    throw new Error(`Parry.gg API error: ${gMsg}`);
  }
  return decodePbMessage(msgPayload);
}

/* =========================================================================
   2. TYPED PROTOBUF DECODERS (100% VERIFIED FROM parry-gg/protos)
   ========================================================================= */
function decodeImage(m) {
  if (!m) return null;
  return { id: pbGetStr(m, 1), url: pbGetStr(m, 2), type: pbGetInt(m, 3, 0) };
}

function pickLogoFromImages(images = []) {
  const list = images.filter(im => im && im.url);
  if (!list.length) return '';
  // Prefer BADGE(4) / AVATAR(2) / FEATURE(5) / BANNER(1) / COVER(3)
  for (const t of [4, 2, 5, 1, 3]) {
    const hit = list.find(im => im.type === t);
    if (hit) return hit.url;
  }
  return list[0].url;
}

function decodeUser(m) {
  if (!m) return null;
  const images = pbGetMsgs(m, 12).map(decodeImage).filter(Boolean);
  const avatar = pbGetStr(m, 7) || (images.find(i => i.type === 2)?.url || images[0]?.url || '');
  return {
    id: pbGetStr(m, 1),
    gamerTag: pbGetStr(m, 2),
    pronouns: pbGetStr(m, 6),
    avatarUrl: avatar,
    country: pbGetStr(m, 9),
    state: pbGetStr(m, 10),
    city: pbGetStr(m, 11),
    sponsor: pbGetStr(m, 15)
  };
}

function decodeEventEntrant(m) {
  if (!m) return null;
  const entrantMsg = pbGetMsg(m, 2);
  const users = entrantMsg ? pbGetMsgs(entrantMsg, 2).map(decodeUser).filter(Boolean) : [];
  const u0 = users[0] || null;
  const rawName = pbGetStr(m, 3) || u0?.gamerTag || 'TBD';
  let sponsor = u0?.sponsor || '';
  let name = u0?.gamerTag || rawName;
  if (!sponsor && rawName.includes('|')) {
    const parts = rawName.split('|');
    sponsor = parts[0].trim();
    name = parts.slice(1).join('|').trim() || rawName;
  }
  const loc = mapLocationToFlags(u0?.country || '', u0?.state || '', u0?.city || '');
  return {
    id: pbGetStr(m, 4) || (entrantMsg ? pbGetStr(entrantMsg, 1) : '') || rawName,
    eventId: pbGetStr(m, 1),
    name,
    sponsor,
    fullName: rawName,
    seed: cleanSeedNum(pbGetInt(m, 6, 0)),
    flag: loc.flag,
    region: loc.region,
    avatar: u0?.avatarUrl || '',
    pronouns: u0?.pronouns || '',
    handle: '',
    users
  };
}

function decodeStreamQueueEntry(m) {
  if (!m) return null;
  return {
    id: pbGetStr(m, 1),
    streamId: pbGetStr(m, 2),
    matchId: pbGetStr(m, 3),
    position: pbGetInt(m, 4, 0),
    status: pbGetInt(m, 5, 0) // 1=QUEUED, 2=ONSTREAM
  };
}

function decodeBracket(m) {
  if (!m) return null;
  const seeds = pbGetMsgs(m, 6).map(sm => ({
    id: pbGetStr(sm, 1),
    seed: cleanSeedNum(pbGetInt(sm, 2, 0)),
    entrant: decodeEventEntrant(pbGetMsg(sm, 3)),
    bracketIndex: pbGetInt(sm, 4, 0)
  }));
  const rounds = pbGetMsgs(m, 14).map(rm => ({
    number: pbGetInt(rm, 1, 0),
    winnersSide: pbGetBool(rm, 2, false),
    label: pbGetStr(rm, 3)
  }));
  const matches = pbGetMsgs(m, 3).map(mm => ({
    id: pbGetStr(mm, 1),
    identifier: pbGetStr(mm, 2),
    round: pbGetInt(mm, 5, 0),
    winnersSide: pbGetBool(mm, 6, false),
    grandFinals: pbGetBool(mm, 7, false),
    prevMatchId1: pbGetStr(mm, 8) || null,
    prevMatchId2: pbGetStr(mm, 9) || null,
    state: pbGetInt(mm, 12, 0), // 1=PENDING, 2=READY, 3=IN_PROGRESS, 4=COMPLETED, 5=CALLED
    slots: pbGetMsgs(mm, 13).map(sl => ({
      slot: pbGetInt(sl, 1, 0),
      seedId: pbGetStr(sl, 2),
      placement: pbGetInt(sl, 3, 0),
      score: pbGetDouble(sl, 4, 0),
      state: pbGetInt(sl, 5, 0) // 1=PENDING, 2=NUMERIC, 3=DQ, 4=BYE
    })),
    winnersPlacement: pbGetInt(mm, 16, 0),
    losersPlacement: pbGetInt(mm, 17, 0),
    streamQueueEntry: decodeStreamQueueEntry(pbGetMsg(mm, 20))
  }));
  const bTypeNum = pbGetInt(m, 11, 2);
  const bracketType = bTypeNum === 1 ? 'SINGLE_ELIMINATION' : bTypeNum === 3 ? 'ROUND_ROBIN' : 'DOUBLE_ELIMINATION';
  return {
    id: pbGetStr(m, 1),
    state: pbGetInt(m, 2, 0),
    matches,
    index: pbGetInt(m, 5, 0),
    seeds,
    name: pbGetStr(m, 8),
    slug: pbGetStr(m, 9),
    typeNum: bTypeNum,
    bracketType,
    rounds
  };
}

function decodePhase(m) {
  if (!m) return null;
  const bTypeNum = pbGetInt(m, 5, 2);
  const bracketType = bTypeNum === 1 ? 'SINGLE_ELIMINATION' : bTypeNum === 3 ? 'ROUND_ROBIN' : 'DOUBLE_ELIMINATION';
  const brackets = pbGetMsgs(m, 3).map(decodeBracket).filter(Boolean);
  return {
    id: pbGetStr(m, 1),
    brackets,
    defaultEntry: pbGetBool(m, 4, false),
    bracketType,
    name: pbGetStr(m, 6),
    state: pbGetInt(m, 7, 0),
    slug: pbGetStr(m, 8),
    numBrackets: pbGetInt(m, 9, brackets.length),
    numEntrants: pbGetInt(m, 10, 0),
    index: pbGetInt(m, 14, 0)
  };
}

function decodeEvent(m) {
  if (!m) return null;
  const gameMsg = pbGetMsg(m, 10);
  const gameName = gameMsg ? pbGetStr(gameMsg, 2) : '';
  const phases = pbGetMsgs(m, 11).map(decodePhase).filter(Boolean).sort((a, b) => a.index - b.index);
  return {
    id: pbGetStr(m, 1),
    tournamentId: pbGetStr(m, 2),
    name: pbGetStr(m, 3),
    game: gameName,
    phases,
    state: pbGetInt(m, 12, 0),
    slug: pbGetStr(m, 13),
    numEntrants: pbGetInt(m, 14, 0)
  };
}

function decodeTournament(m) {
  if (!m) return null;
  const images = pbGetMsgs(m, 12).map(decodeImage).filter(Boolean);
  const slugs = pbGetMsgs(m, 16).map(sm => ({ slug: pbGetStr(sm, 1), type: pbGetInt(sm, 2, 0) })).filter(x => x.slug);
  const primarySlug = (slugs.find(x => x.type === 1) || slugs[0])?.slug || pbGetStr(m, 1);
  const events = pbGetMsgs(m, 13).map(decodeEvent).filter(Boolean);
  return {
    id: pbGetStr(m, 1),
    name: pbGetStr(m, 2) || primarySlug,
    shortName: pbGetStr(m, 3),
    location: pbGetStr(m, 4) || 'Parry.gg',
    state: pbGetInt(m, 11, 0),
    images,
    logoUrl: pickLogoFromImages(images),
    events,
    numAttendees: pbGetInt(m, 14, 0),
    slug: primarySlug,
    slugs
  };
}

/* =========================================================================
   3. URL PARSER & NORMALIZATION HELPERS
   ========================================================================= */
export function parseParryggUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) throw new Error('Enter a parry.gg tournament URL or slug.');
  let cleaned = raw;
  try {
    if (/^https?:\/\//i.test(raw)) {
      const u = new URL(raw);
      cleaned = u.pathname.replace(/^\/+|\/+$/g, '');
    } else {
      cleaned = raw.replace(/^(www\.)?parry\.gg\//i, '').replace(/^\/+|\/+$/g, '');
    }
  } catch {
    cleaned = raw.replace(/^\/+|\/+$/g, '');
  }
  const parts = cleaned.split('/').filter(Boolean);
  if (!parts.length) throw new Error('Could not parse parry.gg tournament slug from URL.');
  const tournamentSlug = parts[0];
  let eventSlug = null;
  if (parts.length >= 2 && !['events', 'brackets', 'attendees', 'register', 'details'].includes(parts[1].toLowerCase())) {
    eventSlug = parts[1];
  } else if (parts.length >= 3 && parts[1].toLowerCase() === 'events') {
    eventSlug = parts[2];
  }
  // Detect UUID v4/v7 tournament ID directly
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tournamentSlug);
  return { tournamentSlug, eventSlug, isUuid };
}

function parryMatchStateToUnified(stateNum, slots = []) {
  if (stateNum === 4) return 'complete';
  if (stateNum === 3) return 'active';
  if (stateNum === 5) return 'called';
  const hasScore = slots.some(s => Number(s.score || 0) > 0);
  if (hasScore) return 'active';
  return 'open';
}

function buildParryRoundLabel(match, roundLabelMap) {
  const key = `${match.winnersSide ? 'W' : 'L'}:${match.round}`;
  if (roundLabelMap.has(key)) return roundLabelMap.get(key);
  if (match.grandFinals) return match.round > 0 ? 'Grand Final' : 'Grand Final Reset';
  if (!match.winnersSide) return `Losers Round ${Math.abs(match.round || 1)}`;
  return `Winners Round ${Math.abs(match.round || 1)}`;
}

function computeParryCapabilities({ entrantsCount, phases, bracket, pools, standings, entrants, sets, streamQueue }) {
  const hasPools = Boolean(pools?.available && Array.isArray(pools.list) && pools.list.length > 0);
  const hasPoolTree = Boolean(pools?.poolTreeData && ((pools.poolTreeData.winnersRounds || []).length || (pools.poolTreeData.losersRounds || []).length || (pools.poolTreeData.rrRounds || []).length));
  const hasBracket = Boolean(bracket?.bracketTree && ((bracket.bracketTree.winnersRounds || []).length || (bracket.bracketTree.losersRounds || []).length || (bracket.bracketTree.rrRounds || []).length));
  const hasStandings = Boolean(Array.isArray(standings?.rows) && standings.rows.length > 0);
  const hasEntrants = Boolean(Array.isArray(entrants) && entrants.length > 0);
  return {
    hasEntrants,
    hasBracket,
    hasPools,
    hasPoolTree,
    hasStandings,
    hasSets: Boolean(Array.isArray(sets) && sets.length > 0),
    hasStreamQueue: Boolean(Array.isArray(streamQueue) && streamQueue.length > 0),
    entrantsCount: Number(entrantsCount || (entrants || []).length || 0),
    phasesCount: Array.isArray(phases) ? phases.length : 0
  };
}

/* =========================================================================
   4. FULL UNIFIED PARRY.GG SYNC PIPELINE
   ========================================================================= */
export async function fetchParryggTournamentRaw(urlOrSlug, apiKey = '') {
  const parsed = parseParryggUrl(urlOrSlug);
  const reqBuf = parsed.isUuid ? pbString(1, parsed.tournamentSlug) : pbString(2, parsed.tournamentSlug);
  const resp = await callParryRpc('TournamentService', 'GetTournament', reqBuf, apiKey);
  const tournament = decodeTournament(pbGetMsg(resp, 1));
  if (!tournament || !tournament.id) {
    throw new Error(`Parry.gg tournament "${parsed.tournamentSlug}" was not found.`);
  }
  return { parsed, tournament };
}

export async function fetchParryggTournamentLogo(urlOrSlug, apiKey = '') {
  const { tournament } = await fetchParryggTournamentRaw(urlOrSlug, apiKey);
  return {
    name: tournament.name,
    slug: tournament.slug,
    logoUrl: tournament.logoUrl || ''
  };
}

export async function syncParryggTournament({
  url = '',
  apiKey = '',
  eventId = null,
  phaseId = null,
  selectedPoolId = null,
  previousData = null
} = {}) {
  const effectiveInput = String(url || previousData?.tournament?.slug || '').trim();
  const { parsed, tournament } = await fetchParryggTournamentRaw(effectiveInput, apiKey);

  // Pick requested or matching event
  const events = tournament.events || [];
  let chosenEvent = null;
  if (eventId) chosenEvent = events.find(e => e.id === String(eventId) || e.slug === String(eventId));
  if (!chosenEvent && parsed.eventSlug) chosenEvent = events.find(e => e.slug?.toLowerCase() === parsed.eventSlug.toLowerCase());
  if (!chosenEvent) chosenEvent = events[0] || null;
  if (!chosenEvent) {
    throw new Error(`Tournament "${tournament.name}" has no events yet on Parry.gg.`);
  }

  // Fetch Event summary (includes full phases + bracket summaries!), Entrants, Placements & Tournament Streams in parallel!
  const getEvReq = Buffer.concat([
    pbString(1, chosenEvent.id),
    pbBytes(3, pbVarint(1, 1)) // GetEventOptions { event_view: EVENT_VIEW_BRACKET_SUMMARY (1) }
  ]);
  const evIdReq = pbBytes(1, pbString(1, chosenEvent.id)); // EventIdentifier { id }
  const plcReq = pbString(1, chosenEvent.id);
  const trnIdReq = pbBytes(1, pbString(1, tournament.id)); // TournamentIdentifier { id }

  const [evResp, entResp, plcResp, streamsResp] = await Promise.all([
    callParryRpc('EventService', 'GetEvent', getEvReq, apiKey).catch(() => null),
    callParryRpc('EventService', 'GetEventEntrants', evIdReq, apiKey).catch(() => null),
    callParryRpc('EventService', 'GetEventPlacements', plcReq, apiKey).catch(() => null),
    callParryRpc('StreamService', 'GetTournamentStreams', trnIdReq, apiKey).catch(() => null)
  ]);

  const fullEvent = evResp ? decodeEvent(pbGetMsg(evResp, 1)) : chosenEvent;
  const phasesRaw = (fullEvent?.phases?.length ? fullEvent.phases : chosenEvent.phases) || [];
  const eventEntrants = entResp ? pbGetMsgs(entResp, 1).map(decodeEventEntrant).filter(Boolean) : [];
  const placementsRaw = plcResp ? pbGetMsgs(plcResp, 1).map(pm => ({
    entrant: decodeEventEntrant(pbGetMsg(pm, 1)),
    placement: pbGetInt(pm, 2, 0),
    wins: pbGetInt(pm, 3, 0),
    losses: pbGetInt(pm, 4, 0),
    seed: cleanSeedNum(pbGetInt(pm, 5, 0))
  })).filter(p => p.entrant) : [];

  // Streams + Stream Queues
  const streamsList = streamsResp ? pbGetMsgs(streamsResp, 1).map(sm => ({
    id: pbGetStr(sm, 1),
    channel: pbGetStr(sm, 4),
    displayName: pbGetStr(sm, 5) || pbGetStr(sm, 4) || 'Stream'
  })).filter(s => s.id) : [];
  const streamNameById = new Map(streamsList.map(s => [s.id, s.displayName]));
  const streamQueueOrder = new Map(); // matchId -> { position, status, streamName }
  if (streamsList.length) {
    const qResults = await Promise.all(
      streamsList.slice(0, 6).map(st =>
        callParryRpc('StreamService', 'GetStreamQueue', pbString(1, st.id), apiKey)
          .then(r => ({ st, entries: pbGetMsgs(r, 1).map(decodeStreamQueueEntry).filter(Boolean) }))
          .catch(() => ({ st, entries: [] }))
      )
    );
    for (const { st, entries } of qResults) {
      for (const e of entries) {
        if (e.matchId) {
          streamQueueOrder.set(e.matchId, { position: e.position, status: e.status, streamName: st.displayName });
        }
      }
    }
  }

  // Fetch full bracket details (matches, seeds, rounds) for every bracket across all phases (capped safely at 32 brackets)
  const bracketMetas = [];
  for (const ph of phasesRaw) {
    for (const br of (ph.brackets || [])) {
      if (br.id) bracketMetas.push({ phase: ph, bracketSummary: br });
    }
  }
  const fetchedBrackets = new Map();
  const BATCH = 6;
  for (let i = 0; i < Math.min(bracketMetas.length, 32); i += BATCH) {
    const slice = bracketMetas.slice(i, i + BATCH);
    const resList = await Promise.all(
      slice.map(({ bracketSummary }) =>
        callParryRpc('BracketService', 'GetBracket', pbString(1, bracketSummary.id), apiKey)
          .then(r => decodeBracket(pbGetMsg(r, 1)))
          .catch(() => bracketSummary)
      )
    );
    for (const br of resList) {
      if (br?.id) fetchedBrackets.set(br.id, br);
    }
  }

  // Build entrant lookup map
  const entrantById = new Map();
  for (const e of eventEntrants) entrantById.set(e.id, e);

  // Convert every bracket's matches into unified sets + pool structures!
  const allSets = [];
  const setsByPhase = new Map();
  const poolsList = [];
  const poolSetsById = new Map();

  for (const ph of phasesRaw) {
    const phSets = [];
    const phBrackets = ph.brackets || [];
    for (let bi = 0; bi < phBrackets.length; bi++) {
      const br = fetchedBrackets.get(phBrackets[bi].id) || phBrackets[bi];
      const seedById = new Map();
      for (const s of (br.seeds || [])) {
        if (s.id) {
          const ent = s.entrant || null;
          if (ent && ent.id && !entrantById.has(ent.id)) entrantById.set(ent.id, ent);
          seedById.set(s.id, { seed: s.seed || ent?.seed || null, entrant: ent });
        }
      }
      const roundLabelMap = new Map();
      for (const r of (br.rounds || [])) {
        if (r.label) roundLabelMap.set(`${r.winnersSide ? 'W' : 'L'}:${r.number}`, r.label);
      }

      // Track winners/losers max round for clean FGC phase naming if label is absent
      const brMatches = br.matches || [];
      const brSets = [];
      for (const m of brMatches) {
        const sortedSlots = [...(m.slots || [])].sort((a, b) => a.slot - b.slot);
        // Skip pure BYE matches (when one slot has SLOT_STATE_BYE = 4)
        if (sortedSlots.some(sl => sl.state === 4)) continue;

        const sl0 = sortedSlots[0] || { slot: 0, seedId: '', score: 0, state: 1 };
        const sl1 = sortedSlots[1] || { slot: 1, seedId: '', score: 0, state: 1 };
        const sInfo0 = sl0.seedId ? seedById.get(sl0.seedId) : null;
        const sInfo1 = sl1.seedId ? seedById.get(sl1.seedId) : null;
        const e0 = sInfo0?.entrant || null;
        const e1 = sInfo1?.entrant || null;

        const stUnified = parryMatchStateToUnified(m.state, sortedSlots);
        const sc0 = Number.isFinite(sl0.score) ? Math.round(sl0.score) : 0;
        const sc1 = Number.isFinite(sl1.score) ? Math.round(sl1.score) : 0;

        let winnerId = null;
        let winnerSide = null;
        if (stUnified === 'complete') {
          if (sl0.placement === 1 || (sl0.placement === 0 && sc0 > sc1) || sl1.state === 3) {
            winnerId = e0?.id || sl0.seedId || null;
            winnerSide = 'p1';
          } else if (sl1.placement === 1 || (sl1.placement === 0 && sc1 > sc0) || sl0.state === 3) {
            winnerId = e1?.id || sl1.seedId || null;
            winnerSide = 'p2';
          }
        }

        const rNum = m.grandFinals
          ? (Math.max(1, Math.abs(m.round || 1)) + 100)
          : (m.winnersSide ? Math.max(1, Math.abs(m.round || 1)) : -Math.max(1, Math.abs(m.round || 1)));
        const roundText = buildParryRoundLabel(m, roundLabelMap);
        const sq = streamQueueOrder.get(m.id) || (m.streamQueueEntry ? {
          position: m.streamQueueEntry.position,
          status: m.streamQueueEntry.status,
          streamName: streamNameById.get(m.streamQueueEntry.streamId) || 'Stream'
        } : null);

        const p1Seed = sInfo0?.seed || e0?.seed || null;
        const p2Seed = sInfo1?.seed || e1?.seed || null;
        const p1Obj = {
          entrantId: e0?.id || sl0.seedId || '',
          slotIndex: sl0.slot,
          name: e0?.name || 'TBD',
          sponsor: e0?.sponsor || '',
          flag: e0?.flag || '',
          region: e0?.region || '',
          avatar: e0?.avatar || '',
          pronouns: e0?.pronouns || '',
          handle: e0?.handle || '',
          seed: p1Seed,
          score: sc0,
          bracket: m.grandFinals ? 'W' : ''
        };
        const p2Obj = {
          entrantId: e1?.id || sl1.seedId || '',
          slotIndex: sl1.slot,
          name: e1?.name || 'TBD',
          sponsor: e1?.sponsor || '',
          flag: e1?.flag || '',
          region: e1?.region || '',
          avatar: e1?.avatar || '',
          pronouns: e1?.pronouns || '',
          handle: e1?.handle || '',
          seed: p2Seed,
          score: sc1,
          bracket: m.grandFinals ? 'L' : ''
        };

        const setObj = {
          id: m.id,
          identifier: m.identifier || '',
          provider: 'parrygg',
          roundText,
          roundNum: rNum,
          phaseId: ph.id,
          phaseName: ph.name || 'Bracket',
          phaseGroupId: br.id,
          phaseGroupDisplay: br.name || `Pool ${String.fromCharCode(65 + (bi % 26))}`,
          bracketType: br.bracketType || ph.bracketType || 'DOUBLE_ELIMINATION',
          state: stUnified,
          winnerId,
          streamName: sq ? sq.streamName : '',
          streamPos: sq ? sq.position : null,
          upset: stUnified === 'complete' ? computeUpsetInfo(p1Seed, p2Seed, winnerSide) : null,
          p1: p1Obj,
          p2: p2Obj
        };
        brSets.push(setObj);
        phSets.push(setObj);
        allSets.push(setObj);
      }

      // If this phase has multiple brackets OR is Round Robin, expose it as a Pool too!
      if (phBrackets.length > 1 || br.bracketType === 'ROUND_ROBIN') {
        const pStats = new Map();
        for (const s of (br.seeds || [])) {
          if (!s.entrant) continue;
          pStats.set(s.entrant.id, {
            entrantId: s.entrant.id,
            name: s.entrant.name,
            sponsor: s.entrant.sponsor,
            flag: s.entrant.flag,
            region: s.entrant.region,
            avatar: s.entrant.avatar,
            seed: s.seed || s.entrant.seed || null,
            wins: 0,
            losses: 0
          });
        }
        for (const st of brSets) {
          if (st.state !== 'complete' || !st.winnerId) continue;
          const a = pStats.get(st.p1.entrantId);
          const b = pStats.get(st.p2.entrantId);
          if (a && st.winnerId === st.p1.entrantId) a.wins++; else if (a) a.losses++;
          if (b && st.winnerId === st.p2.entrantId) b.wins++; else if (b) b.losses++;
        }
        const players = [...pStats.values()].sort((a, b) => (b.wins - a.wins) || (a.losses - b.losses) || ((a.seed || 9999) - (b.seed || 9999)));
        poolsList.push({
          id: br.id,
          displayIdentifier: br.name || `Pool ${bi + 1}`,
          name: br.name || `Pool ${bi + 1}`,
          phaseId: ph.id,
          phaseName: ph.name || 'Pools',
          bracketType: br.bracketType || 'DOUBLE_ELIMINATION',
          players,
          setsCount: brSets.length
        });
        poolSetsById.set(br.id, { br, ph, sets: brSets });
      }
    }
    setsByPhase.set(ph.id, phSets);
  }

  // Phases metadata & roles
  const phasesFormatted = phasesRaw.map((ph, idx) => ({
    id: ph.id,
    name: ph.name || `Phase ${idx + 1}`,
    bracketType: ph.bracketType || 'DOUBLE_ELIMINATION',
    groupCount: ph.numBrackets || (ph.brackets || []).length || 1,
    numSeeds: ph.numEntrants || eventEntrants.length,
    phaseOrder: idx + 1,
    state: ph.state === 4 ? 'COMPLETED' : (ph.state === 3 ? 'ACTIVE' : 'CREATED')
  }));
  const annotatedPhases = annotatePhaseRoles(phasesFormatted);
  const mainFinalsPhase = selectMainFinalsPhase(annotatedPhases, phaseId) || annotatedPhases[annotatedPhases.length - 1] || null;
  const finalsSets = mainFinalsPhase ? (setsByPhase.get(mainFinalsPhase.id) || allSets) : allSets;

  // Build canonical Top 8 & Full Bracket Tree
  const effBracketType = mainFinalsPhase?.bracketType || 'DOUBLE_ELIMINATION';
  const builtTree = buildBracketTreeFromSets(finalsSets, {
    bracketType: effBracketType,
    phaseName: mainFinalsPhase?.name || 'Finals'
  });
  const bracketTree = builtTree?.bracketTree || builtTree;
  const top8Slots = builtTree?.slots || buildTop8BracketFromSets(finalsSets, []).slots;
  const bracket = {
    phaseId: mainFinalsPhase?.id || null,
    phaseName: mainFinalsPhase?.name || 'Main Bracket',
    bracketType: effBracketType,
    format: normalizeCompetitionFormat(effBracketType, (bracketTree?.losersRounds || []).length > 0),
    slots: top8Slots,
    hasReset: Boolean(builtTree?.hasReset),
    bracketTree,
    phases: annotatedPhases
  };

  // Pools payload + selected pool tree
  let poolsPayload = { available: false, phaseId: null, phaseName: '', list: [], poolTreePoolId: null, poolTreeTitle: '', poolTreeData: null };
  if (poolsList.length > 0) {
    const poolsPhase = selectPoolsPhase(annotatedPhases, null);
    const chosenPool = (selectedPoolId && poolsList.find(p => p.id === String(selectedPoolId))) || poolsList[0];
    const pData = chosenPool ? poolSetsById.get(chosenPool.id) : null;
    const builtPool = pData ? buildBracketTreeFromSets(pData.sets, { bracketType: pData.br.bracketType, phaseName: chosenPool.name }) : null;
    const poolTreeData = builtPool?.bracketTree || builtPool || null;
    poolsPayload = {
      available: true,
      phaseId: poolsPhase?.id || chosenPool?.phaseId || null,
      phaseName: poolsPhase?.name || chosenPool?.phaseName || 'Pools',
      list: poolsList,
      poolTreePoolId: chosenPool?.id || null,
      poolTreeTitle: chosenPool ? `${chosenPool.phaseName} · ${chosenPool.name}` : '',
      poolTreeData
    };
  }

  // Standings / Placements
  const isCompleted = fullEvent?.state === 4 || tournament.state === 4;
  const standingsRows = placementsRaw
    .sort((a, b) => (a.placement || 9999) - (b.placement || 9999) || ((a.seed || 9999) - (b.seed || 9999)))
    .map((p, idx) => ({
      place: p.placement || (idx + 1),
      entrantId: p.entrant.id,
      name: p.entrant.name,
      sponsor: p.entrant.sponsor,
      flag: p.entrant.flag,
      region: p.entrant.region,
      avatar: p.entrant.avatar,
      handle: p.entrant.handle || '',
      seed: p.seed || p.entrant.seed || null,
      wins: p.wins,
      losses: p.losses
    }));

  // Entrants + Seeds consolidation
  const participantsList = [...entrantById.values()].map(e => ({
    entrantId: e.id,
    name: e.name,
    sponsor: e.sponsor,
    flag: e.flag,
    region: e.region,
    avatar: e.avatar,
    pronouns: e.pronouns,
    handle: e.handle || '',
    seed: e.seed || null,
    initialSeed: e.seed || null
  }));
  const seedsSorted = [...participantsList].sort((a, b) => (a.seed || 9999) - (b.seed || 9999));
  const consolidatedEntrants = consolidateTournamentEntrants({
    entrants: participantsList,
    seeds: seedsSorted,
    pools: poolsList,
    standings: standingsRows,
    sets: allSets
  });

  // Stream Queue (sorted by queue position, prioritizing ONSTREAM/ACTIVE)
  const streamQueue = allSets
    .filter(s => s.streamName && s.state !== 'complete')
    .sort((a, b) => (a.streamPos ?? 999) - (b.streamPos ?? 999));

  const setsWithPlayers = allSets.filter(s => s.p1.name !== 'TBD' || s.p2.name !== 'TBD');
  const standings = {
    isCompleted,
    status: isCompleted ? 'final' : 'provisional',
    rows: standingsRows,
    placements: standingsRows.slice(0, 12)
  };
  const lifecycle = computeTournamentLifecycle({
    eventState: isCompleted ? 'COMPLETED' : (fullEvent?.state === 3 ? 'ACTIVE' : 'CREATED'),
    phases: annotatedPhases,
    sets: setsWithPlayers,
    standingsRows
  });
  const capabilities = computeParryCapabilities({
    entrantsCount: consolidatedEntrants.length || fullEvent?.numEntrants || 0,
    phases: annotatedPhases,
    bracket,
    pools: poolsPayload,
    standings,
    entrants: consolidatedEntrants,
    sets: setsWithPlayers,
    streamQueue
  });

  return reconcilePoolsAndBracketProvenance({
    provider: 'parrygg',
    syncedAt: Date.now(),
    tournament: {
      id: tournament.id,
      name: tournament.name,
      slug: tournament.slug,
      location: tournament.location || 'Parry.gg',
      logoUrl: tournament.logoUrl || '',
      bannerUrl: ''
    },
    events: events.map(ev => ({
      id: ev.id,
      name: ev.name,
      slug: ev.slug,
      numEntrants: ev.numEntrants || 0,
      game: ev.game || '',
      phases: ev.id === fullEvent?.id ? annotatedPhases : (ev.phases || []).map((p, i) => ({ id: p.id, name: p.name, phaseOrder: i + 1 }))
    })),
    selectedEventId: fullEvent?.id || chosenEvent.id,
    selectedEventName: fullEvent?.name || chosenEvent.name,
    gameName: fullEvent?.game || chosenEvent.game || '',
    entrantsCount: consolidatedEntrants.length || fullEvent?.numEntrants || 0,
    entrants: consolidatedEntrants,
    entrantsMeta: { totalCount: consolidatedEntrants.length, pagesFetched: 1, totalPages: 1, truncated: false, consolidatedCount: consolidatedEntrants.length },
    lifecycle,
    capabilities,
    phases: annotatedPhases,
    selectedPhaseId: mainFinalsPhase?.id || null,
    seedingAvailable: seedsSorted.some(p => Boolean(p.seed)),
    seeds: seedsSorted,
    streamQueue,
    sets: setsWithPlayers,
    participants: participantsList,
    bracket,
    pools: poolsPayload,
    standings,
    warnings: !apiKey ? ['Connected in public read-only mode (no API Key). Add your Parry.gg API Key to report match scores.'] : []
  });
}

/* =========================================================================
   5. REPORT LIVE / FINAL MATCH RESULT TO PARRY.GG (MatchService/SetMatchResult)
   ========================================================================= */
export async function reportParryggMatch({
  matchId,
  p1Score = 0,
  p2Score = 0,
  p1SlotIndex = 0,
  p2SlotIndex = 1,
  apiKey = '',
  liveOnly = false
}) {
  const key = String(apiKey || '').trim();
  if (!key) {
    throw new Error('Reporting results to Parry.gg requires your personal X-API-KEY (generate one in parry.gg → Profile → Developer / API Keys).');
  }
  const id = String(matchId || '').trim();
  if (!id) throw new Error('Missing Parry.gg match ID.');

  // MatchResultSlotMutation { slot=1 (int32), score=2 (double), state=3 (SLOT_STATE_NUMERIC=2) }
  const slot0 = Buffer.concat([pbVarint(1, Number(p1SlotIndex ?? 0)), pbDouble(2, Number(p1Score) || 0), pbVarint(3, 2)]);
  const slot1 = Buffer.concat([pbVarint(1, Number(p2SlotIndex ?? 1)), pbDouble(2, Number(p2Score) || 0), pbVarint(3, 2)]);
  const matchResult = Buffer.concat([pbBytes(1, slot0), pbBytes(1, slot1)]);

  // SetMatchResultRequest { id=1, result=2, finalize=3 (bool) }
  const req = Buffer.concat([
    pbString(1, id),
    pbBytes(2, matchResult),
    pbVarint(3, liveOnly ? 0 : 1)
  ]);
  await callParryRpc('MatchService', 'SetMatchResult', req, key);
  return {
    matchId: id,
    p1Score: Number(p1Score) || 0,
    p2Score: Number(p2Score) || 0,
    finalized: !liveOnly
  };
}
