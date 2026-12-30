#!/usr/bin/env node
// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/**
 * FGC Open Scorebars — Ultra-Lightweight Zero-Dependency Local Server
 * Uses only Node.js built-in modules (~15MB RAM, <5ms SSE latency).
 *
 * Serves:
 *   GET  /             -> index.html (OBS Browser Source 1920x1080)
 *   GET  /panel        -> panel.html (Local Control Panel + OBS Custom Dock + Mobile LAN)
 *   GET  /api/state    -> Current scoreboard JSON state
 *   POST /api/state    -> Update state (merges or replaces) & broadcasts to all overlays via SSE
 *   GET  /api/events   -> Server-Sent Events (SSE) real-time stream
 *   GET  /api/players  -> Saved local player database (autocomplete/history)
 *   POST /api/players  -> Save/update/delete player entry
 *   GET  /api/info     -> Local LAN IPs and URLs for OBS & mobile remote control
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { execFile, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isPathInside, writeFileAtomic, writeJsonAtomic as writeJsonAtomicSafe, safeFetchBuffer } from './safe-io.mjs';
import { captureOverlayPng, findChromiumExecutable } from './export-png.mjs';
import {
  connectStartGG,
  clearSeedCache,
  parseStartGGUrl,
  parseChallongeUrl,
  fetchStartGGEventSets,
  fetchStartGGEventSeeds,
  fetchStartGGEntrants,
  fetchStartGGEventEntrantsAll,
  consolidateTournamentEntrants,
  normalizeBracketCut,
  fetchStartGGTournamentLogo,
  fetchStartGGStandings,
  fetchStartGGPhaseBracket,
  fetchStartGGPools,
  fetchStartGGPoolTree,
  syncStartGGTournament,
  syncChallongeTournament,
  repairCachedChallongeStandings,
  computeTournamentCapabilities,
  reconcilePoolsAndBracketProvenance,
  reportStartGGSet,
  connectChallonge,
  fetchChallongeTournamentLogo,
  fetchChallongeStandings,
  fetchChallongeBracket,
  fetchChallongePools,
  reportChallongeMatch,
  getDemoTournament,
  getDemoSyncedSnapshot,
  getDemoSeeding,
  getDemoStandings,
  buildTop8BracketFromSets,
  getDemoBracket,
  getDemoTop8Bracket,
  getDemoPools,
  getDemoPoolTree,
  getDemoPoolTreeData,
  getDemoTop16,
  getDemoStandingsRows,
  getDemoEntrantsRoster,
  DEMO_GAME_CONFIGS,
  resolveDemoGameId,
  reportDemoSet,
  cleanSeedNum,
  parseStartGGProfileInput,
  resolveStartGGPlayerProfile,
  fetchStartGGPlayerCareer,
  fetchStartGGPlayerEventSets,
  extractTournamentMatchHistoryFromSnap
} from './tournaments.mjs';
import { createAssetManager } from './assets.mjs';
import { createFlagManager } from './flags-manager.mjs';
import { createSfxManager, DEFAULT_AUDIO_STATE, normalizeAudioState, mergeAudioState } from './sfx-manager.mjs';
import { createTeamBattleManager } from './team-battle.mjs';
import { createCustomOverlayManager, isCustomOverlayId } from './custom-overlays.mjs';
import {
  syncParryggTournament,
  fetchParryggTournamentLogo,
  reportParryggMatch,
  parseParryggUrl
} from './parrygg.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..', '..');
const WEB_DIR = path.join(ROOT_DIR, 'app', 'web');
const ASSETS_STATIC_DIR = path.join(ROOT_DIR, 'assets');

const PKG_VERSION = (() => {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
    return typeof pkg?.version === 'string' && pkg.version.trim() ? pkg.version.trim() : '';
  } catch { return ''; }
})();
export const APP_VERSION = PKG_VERSION || '3.4.8';
const GITHUB_REPO = 'N5K-dev/fgc-open-scorebars';
export const KOFI_URL = 'https://ko-fi.com/nordi5ke';

// Curated offline-ready multi-locale highlights for installed versions (shown in Version & What's New modal)
const RELEASE_HIGHLIGHTS = {
  '3.4.8': {
    title: {
      en: 'Minor Fixes & VS Splash Stability',
      es: 'Corrección de Fallos Menores y Estabilidad en VS Splash',
      ja: '軽微な不具合修正とVS画面の安定性改善',
      de: 'Kleinere Fehlerbehebungen & VS-Splash-Stabilität',
      fr: 'Corrections mineures et stabilité Écran VS',
      it: 'Correzioni minori e stabilità Schermata VS',
      pt: 'Correções menores e estabilidade do Ecrã VS'
    },
    items: {
      en: [
        'Minor fixes and general stability improvements across VS Splash preview and OBS output.',
        'Smoother real-time dragging for all VS Splash elements and improved character centering consistency.'
      ],
      es: [
        'Corrección de fallos menores y mejoras de estabilidad entre la preview de Pantalla VS y OBS.',
        'Arrastre en tiempo real más fluido para todos los elementos de Pantalla VS y mejor consistencia en el centrado de renders.'
      ],
      ja: [
        'VS画面プレビューとOBS出力間の軽微な不具合修正および安定性向上。',
        'VS画面の全要素のリアルタイムドラッグとキャラクター中央揃えの精度を改善。'
      ],
      de: [
        'Kleinere Fehlerbehebungen und Stabilitätsverbesserungen zwischen VS-Vorschau und OBS.',
        'Flüssigeres Echtzeit-Ziehen aller VS-Elemente und konsistentere Render-Zentrierung.'
      ],
      fr: [
        'Corrections mineures et améliorations de stabilité entre l’aperçu Écran VS et OBS.',
        'Glisser-déposer temps réel plus fluide pour tous les éléments VS et centrage des rendus plus cohérent.'
      ],
      it: [
        'Correzioni minori e miglioramenti di stabilità tra l’anteprima Schermata VS e OBS.',
        'Trascinamento in tempo reale più fluido per tutti gli elementi VS e centratura dei render più coerente.'
      ],
      pt: [
        'Correções menores e melhorias de estabilidade entre a pré-visualização do Ecrã VS e o OBS.',
        'Arrasto em tempo real mais fluido para todos os elementos VS e centragem de renders mais consistente.'
      ]
    }
  },
  '3.4.7': {
    title: {
      en: 'Flag Studio, Sync Fixes, Typography & Security Hardening',
      es: 'Editor de Banderas, Sincronización, Tipografía y Estabilidad',
      ja: '国旗スタジオ・リアルタイム同期修正・フォント調整・安定性強化',
      de: 'Flaggen-Studio, Sync-Fixes, Typografie & Stabilität',
      fr: 'Studio Drapeaux, Synchronisation, Typographie & Stabilité',
      it: 'Studio Bandiere, Sincronizzazione, Tipografia e Stabilità',
      pt: 'Estúdio de Bandeiras, Sincronização, Tipografia e Estabilidade'
    },
    items: {
      en: [
        'Unified Flag Studio: resize, width, height, offsets, corner radius, slant & distortion-free fade across all presets and Custom Overlays.',
        'Cross-Workspace Sync fixes: instant, reliable sync across Scorebars, VS Splash, Brackets, Results & OBS Dock.',
        'Font Scale (60–150%) & Letter Spacing (0–20) fixed across all 100+ presets (T8, SF6, Game HUDs & Smash).',
        'Refined T8 The Mixup 2025 preset, atomic saves, security hardening & automated test suite.'
      ],
      es: [
        'Editor de Banderas unificado: escala, ancho, alto, posición X/Y, esquinas, inclinación y difuminado sin deformación en todos los presets y Custom Overlays.',
        'Sincronización entre pestañas reparada: Marcadores, Pantalla VS, Brackets, Resultados y OBS Dock siempre al día.',
        'Escala de nombre (60–150%) y espaciado de letras (0–20) corregidos en los más de 100 presets (T8, SF6, juegos y Smash).',
        'Preset T8 The Mixup 2025 refinado, guardado atómico, blindaje de seguridad y suite de tests automáticos.'
      ],
      ja: [
        '統合国旗スタジオ：全プリセット＆カスタムオーバーレイでサイズ・幅・高さ・位置・角丸・歪みのないフェードに対応。',
        'タブ間同期を修正：スコアバー・VS画面・ブラケット・リザルト・OBSドックがリアルタイムで確実に同期。',
        '文字サイズ倍率（60–150%）と字間（0–20）を全100種以上のプリセットで正常動作するよう修正。',
        'T8 The Mixup 2025 プリセット調整、安全なアトミック保存、セキュリティ強化および自動テストを追加。'
      ],
      de: [
        'Einheitliches Flaggen-Studio: Skalierung, Breite, Höhe, Versatz, Eckenradius, Neigung & verzerrungsfreier Verlauf für alle Presets & Custom Overlays.',
        'Synchronisation zwischen Scorebars, VS-Screen, Brackets, Ergebnissen & OBS-Dock behoben.',
        'Namensskalierung (60–150 %) & Zeichenabstand (0–20) für alle 100+ Presets repariert.',
        'T8 The Mixup 2025 Preset verfeinert, atomares Speichern, Sicherheits-Hardening & automatisierte Tests.'
      ],
      fr: [
        'Studio Drapeaux unifié : taille, largeur, hauteur, position, arrondi, inclinaison et fondu sans déformation sur tous les presets et Custom Overlays.',
        'Synchronisation temps réel corrigée entre Scorebars, Écran VS, Brackets, Résultats et Dock OBS.',
        'Échelle du nom (60–150 %) et espacement des lettres (0–20) corrigés sur plus de 100 presets.',
        'Preset T8 The Mixup 2025 affiné, sauvegardes atomiques, durcissement sécurité et suite de tests.'
      ],
      it: [
        'Studio Bandiere unificato: scala, larghezza, altezza, posizione, angoli, inclinazione e sfumatura senza distorsioni su tutti i preset e Custom Overlay.',
        'Sincronizzazione in tempo reale corretta tra Scorebar, Schermata VS, Bracket, Risultati e Dock OBS.',
        'Scala nome (60–150%) e spaziatura lettere (0–20) corrette su oltre 100 preset.',
        'Preset T8 The Mixup 2025 rifinito, salvataggi atomici, sicurezza rafforzata e suite di test.'
      ],
      pt: [
        'Estúdio de Bandeiras unificado: escala, largura, altura, posição, cantos, inclinação e esbatimento sem distorção em todos os presets e Custom Overlays.',
        'Sincronização em tempo real corrigida entre Marcadores, Ecrã VS, Brackets, Resultados e OBS Dock.',
        'Escala do nome (60–150%) e espaçamento de letras (0–20) corrigidos em mais de 100 presets.',
        'Preset T8 The Mixup 2025 refinado, gravação atómica, reforço de segurança e suite de testes.'
      ]
    }
  },
  '3.4.6': {
    title: {
      en: 'Minor Fixes & Stability Improvements',
      es: 'Correcciones Menores y Mejoras de Estabilidad',
      ja: '軽微な修正および安定性の向上',
      de: 'Kleinere Korrekturen & Stabilitätsverbesserungen',
      fr: 'Corrections mineures et améliorations de stabilité',
      it: 'Correzioni minori e miglioramenti di stabilità',
      pt: 'Correções menores e melhorias de estabilidade'
    },
    items: {
      en: [
        'Minor fixes and general improvements across character asset resolution, Results, and Scorebars.'
      ],
      es: [
        'Correcciones menores y mejoras generales en la resolución de assets, Resultados y Marcadores.'
      ],
      ja: [
        'キャラクターアセット取得、リザルト、スコアバーに関する軽微な修正と全般的な改善。'
      ],
      de: [
        'Kleinere Korrekturen und allgemeine Verbesserungen bei Charakter-Assets, Ergebnissen und Scorebars.'
      ],
      fr: [
        'Corrections mineures et améliorations générales sur les assets de personnages, Résultats et Scorebars.'
      ],
      it: [
        'Correzioni minori e miglioramenti generali su asset personaggi, Risultati e Scorebar.'
      ],
      pt: [
        'Correções menores e melhorias gerais na resolução de assets, Resultados e Marcadores.'
      ]
    }
  },
  '3.4.5': {
    title: {
      en: 'VS History Pro Studio, VS Carousel, Smart Pack Link, Bar Geometry & 4 New Avatar HUDs',
      es: 'Historial VS Pro Studio, Carrusel VS, Pack Vinculado, Geometría de Barras y 4 HUDs de Avatar',
      ja: 'VS実績プロスタジオ・VSカルーセル・デザイン連動パック・バー形状調整＆Avatar新HUD4種',
      de: 'VS-Verlauf Pro Studio, VS-Karussell, Design-Paket-Link, Balkengeometrie & 4 neue Avatar-HUDs',
      fr: 'Historique VS Pro Studio, Carrousel VS, Lien Design-Pack, Géométrie & 4 nouveaux HUDs Avatar',
      it: 'Cronologia VS Pro Studio, Carosello VS, Pack Collegato, Geometria Barre & 4 nuovi HUD Avatar',
      pt: 'Histórico VS Pro Studio, Carrossel VS, Pack Associado, Geometria de Barras e 4 novos HUDs Avatar'
    },
    items: {
      en: [
        'VS Splash History Pro Studio (?mode=history) & Autonomous VS Carousel: all 48 VS designs adapted across 12 unique archetypes, WYSIWYG editing, preview-only safe guides & automatic OBS slide rotation.',
        'Smart Design ↔ Character Pack Linking: Main, Support, Match Preview & Results stay synced to your selected game design (with per-game Custom Pack memory and 1-click Manual Pin).',
        'Complete Wing & Bar Geometry: new Center Gap & Vertical Thickness controls (real bar height — zero text, flag or score-circle distortion) plus Wing Offset Y and live vertical preview grip.',
        '4 New Avatar Legends Scorebars (9 total): Spirit Medallion HUD, Order of the White Lotus, Republic City Deco & Blood Moon Eclipse, plus collapsible Designs sidebars, smooth 1v1 VS drag/zoom, team logo renaming & live Brackets auto-refresh fixes.'
      ],
      es: [
        'Estudio Pro de Historial VS (?mode=history) y Carrusel VS Autónomo: los 48 diseños VS adaptados en 12 arquetipos únicos, edición WYSIWYG, guías solo-preview y rotación automática en OBS.',
        'Vinculación inteligente Diseño ↔ Pack de Personajes: Main, Support, Preview de Combate y Resultados sincronizados con el diseño elegido (con memoria de Custom Packs por juego y Fijado manual en 1 clic).',
        'Geometría completa de Alas y Barras: nuevos controles de Separación Central y Altura / Grosor Vertical (altura real sin deformar textos, banderas ni círculos), Desplazamiento Y y tirador vertical en preview.',
        '4 nuevos Scorebars de Avatar Legends (9 en total): Spirit Medallion HUD, Order of the White Lotus, Republic City Deco y Blood Moon Eclipse; además de barras de diseños plegables, drag/zoom fluido en VS 1v1, renombrado de logos de equipo y mejoras de auto-sync en Brackets.'
      ],
      ja: [
        'VS実績プロスタジオ（?mode=history）＆自律VSカルーセル：全48種のVSデザインを12系統の独自構成で最適化。WYSIWYG編集、プレビュー専用ガイド、OBS自動ローテーション対応。',
        'デザイン ↔ キャラパック自動連動：メイン・サポート・対戦プレビュー・リザルトを選択中ゲームに統一（ゲーム別カスタムパック記憶＆手動固定切替対応）。',
        'ウィング・バー形状拡張：中央間隔（センターギャップ）と縦の厚み（文字・国旗・円を歪めない実高さ調整）、縦オフセットY、プレビュー縦リサイズハンドルを追加。',
        'Avatar Legends新スコアバー4種（計9種）：Spirit Medallion HUD / Order of the White Lotus / Republic City Deco / Blood Moon Eclipse＋折りたたみデザインバー、VS 1v1滑らか操作、ロゴ名変更、トーナメント表自動更新修正。'
      ],
      de: [
        'VS-Verlauf Pro Studio (?mode=history) & Autonomes VS-Karussell: alle 48 VS-Designs in 12 eigenen Archetypen, WYSIWYG-Editor, Vorschau-Hilfslinien & automatische OBS-Rotation.',
        'Intelligente Verknüpfung Design ↔ Charakterpaket: Main, Support, Match-Vorschau & Ergebnisse bleiben mit dem gewählten Spiel-Design synchron (inkl. Custom-Pack-Speicher & manuellem Anheften).',
        'Erweiterte Flügel- & Balkengeometrie: neuer Mittelabstand & vertikale Höhe (echte Höhe ohne Verzerrung von Text, Flaggen oder Punktekreisen), Flügel-Y-Versatz & vertikaler Vorschau-Griff.',
        '4 neue Avatar-Legends-Scorebars (9 gesamt): Spirit Medallion HUD, Order of the White Lotus, Republic City Deco & Blood Moon Eclipse, plus einklappbare Design-Leisten, flüssiges VS-1v1-Drag/Zoom, Team-Logo-Umbenennung & Live-Bracket-Sync-Fixes.'
      ],
      fr: [
        'Studio Pro Historique VS (?mode=history) & Carrousel VS autonome : les 48 designs VS adaptés en 12 archétypes uniques, édition WYSIWYG, guides aperçu uniquement & rotation automatique OBS.',
        'Lien intelligent Design ↔ Pack de personnages : Main, Support, Aperçu de match et Résultats restent synchronisés avec le design choisi (mémoire de Custom Packs par jeu + épinglage manuel en 1 clic).',
        'Géométrie complète des Ailes et Barres : nouveaux réglages Écart central et Épaisseur verticale (hauteur réelle sans déformer textes, drapeaux ni cercles), Décalage Y et poignée verticale en aperçu.',
        '4 nouveaux Scorebars Avatar Legends (9 au total) : Spirit Medallion HUD, Order of the White Lotus, Republic City Deco et Blood Moon Eclipse, plus barres de designs pliables, drag/zoom VS 1v1 fluide, renommage des logos d’équipe et correctifs d’auto-sync Brackets.'
      ],
      it: [
        'Cronologia VS Pro Studio (?mode=history) e Carosello VS autonomo: tutti i 48 design VS adattati in 12 archetipi unici, modifica WYSIWYG, guide solo anteprima e rotazione automatica su OBS.',
        'Collegamento intelligente Design ↔ Pack personaggi: Main, Support, Anteprima match e Risultati sempre allineati al design scelto (con memoria Custom Pack per gioco e blocco manuale in 1 clic).',
        'Geometria completa Ali e Barre: nuovi controlli Distanza centrale e Spessore verticale (altezza reale senza distorcere testi, bandiere o cerchi punteggio), Offset Y ali e maniglia verticale in anteprima.',
        '4 nuovi Scorebar Avatar Legends (9 totali): Spirit Medallion HUD, Order of the White Lotus, Republic City Deco e Blood Moon Eclipse, più barre design richiudibili, drag/zoom VS 1v1 fluido, rinomina loghi team e fix auto-aggiornamento Bracket.'
      ],
      pt: [
        'Estúdio Pro de Histórico VS (?mode=history) e Carrossel VS Autónomo: os 48 designs VS adaptados em 12 arquétipos únicos, edição WYSIWYG, guias apenas na pré-visualização e rotação automática no OBS.',
        'Associação inteligente Design ↔ Pack de Personagens: Main, Support, Pré-visualização e Resultados sincronizados com o design escolhido (com memória de Custom Packs por jogo e fixação manual num clique).',
        'Geometria completa de Alas e Barras: novos controlos de Separação Central e Espessura Vertical (altura real sem distorcer textos, bandeiras nem discos), Deslocamento Y e pega vertical na pré-visualização.',
        '4 novos Scorebars Avatar Legends (9 no total): Spirit Medallion HUD, Order of the White Lotus, Republic City Deco e Blood Moon Eclipse, mais barras de designs retráteis, drag/zoom VS 1v1 fluido, renomeação de logótipos de equipa e correções de auto-sync em Brackets.'
      ]
    }
  },
  '3.4.1': {
    title: {
      en: 'Brackets Carousel, Flag ↔ Team Logo, 7 Full Languages (incl. PT-PT) & v3.1–v3.4 Upgrade',
      es: 'Carrusel de Brackets, Bandera ↔ Logo de Equipo, 7 Idiomas (incl. PT-PT) y Salto v3.1–v3.4',
      ja: 'トーナメント表カルーセル・国旗↔チームロゴ切替・7言語完全対応（欧州ポルトガル語含む）',
      de: 'Bracket-Karussell, Flagge ↔ Team-Logo, 7 volle Sprachen (inkl. PT-PT) & v3.1–v3.4 Upgrade',
      fr: 'Carrousel Brackets, Drapeau ↔ Logo d’équipe, 7 langues complètes (dont PT-PT)',
      it: 'Carosello Bracket, Bandiera ↔ Logo Team, 7 lingue complete (incl. PT-PT)',
      pt: 'Carrossel de Brackets, Bandeira ↔ Logo de Equipa e 7 Idiomas Completos (PT-PT)'
    },
    items: {
      en: [
        'Autonomous Brackets Presentation Carousel: auto-rotates Bracket, Pools, Standings & Entrants Roster in OBS with configurable timers and smart wait-until-scroll-ends support.',
        'Live Flag ↔ Team/Sponsor Logo Alternation: syncs a player’s sponsor tag with local branding logos + live Zoom, X/Y offset, Tilt & Padding framing controls, size/weight limits, and silent flag fallback.',
        '7 Full Languages (EN, ES, JA, DE, FR, IT, PT-PT): complete Control Panel, OBS Live Dock, Interactive Tutorials, 15 SVG diagrams & Spotlight Tours with zero Beta badges.',
        'Includes all v3.1.x milestones: full Parry.gg unification, 15s live Brackets/Roster auto-sync, 15 new Scorebars (DBFZ, UMvC3, GGST — 108 total), Character Packs in Scorebars, universal long-name Auto-Fit, VS Career/History & Global Both-Chars framing, Simple/Full Mode & 60s Quick Start.'
      ],
      es: [
        'Carrusel Autónomo de Presentación en Brackets: rota automáticamente en OBS entre Bracket, Pools, Clasificación e Inscritos con tiempos configurables y espera inteligente al fin del scroll.',
        'Alternancia en vivo Bandera ↔ Logo de Equipo/Sponsor: vincula el tag del jugador con logos locales e incluye controles de Zoom, Posición X/Y, Inclinación, Margen, límites recomendados y fallback silencioso.',
        '7 Idiomas Completos (EN, ES, JA, DE, FR, IT, PT-PT): Panel, OBS Live Dock, Tutoriales interactivos, 15 diagramas SVG y Tour Spotlight traducidos al 100 % sin etiquetas Beta.',
        'Incluye todo el salto v3.1.x: integración total con Parry.gg, auto-sync 15s en Brackets/Inscritos, 15 nuevos Scorebars (DBFZ, UMvC3, GGST — 108 en 10 juegos), Packs en Scorebars, Auto-Fit universal, Palmarés/Historial y Ambos Personajes en VS, Modo Simple y Quick Start 60s.'
      ],
      ja: [
        'トーナメント表 自律カルーセル：OBS上で Bracket / Pools / 順位表 / 参加者一覧をタイマーやスクロール完了待ち付きで自動ローテーション表示。',
        '国旗 ↔ チーム/スポンサーロゴ自動切替：プレイヤータグとローカルロゴを同期切替し、ズーム・X/Y位置・傾き・余白調整やサイズ推奨チェックにも対応。',
        '7言語完全対応（EN / ES / JA / DE / FR / IT / PT-PT）：管理パネル、OBSライブドック、チュートリアル、15種のSVG図解、スポットライトツアーを全訳（Beta表示なし）。',
        'v3.1.xの全機能も収録：Parry.gg完全統合、15秒ごとの表/参加者自動同期、15種の新スコアバー（DBFZ/UMvC3/GGST・計108種）、スコアバー用キャラパック、長名Auto-Fit、VS実績/履歴＆両キャラ一括調整、シンプル/60秒クイックスタート。'
      ],
      de: [
        'Autonomes Bracket-Präsentationskarussell: rotiert Bracket, Pools, Platzierungen & Teilnehmerliste automatisch in OBS inkl. konfigurierbarer Timer und Smart-Scroll-Wartezeit.',
        'Live-Wechsel Flagge ↔ Team-/Sponsor-Logo: verknüpft Spielertags mit lokalen Logos inkl. Zoom-, X/Y-, Neigungs-, Abstandsreglern, Größenlimits & leisem Fallback.',
        '7 vollständige Sprachen (EN, ES, JA, DE, FR, IT, PT-PT): Control Panel, OBS Live Dock, Tutorials, 15 SVG-Diagramme & Spotlight-Tour komplett ohne Beta-Badges übersetzt.',
        'Inkl. aller v3.1.x-Meilensteine: volle Parry.gg-Integration, 15s Live-Brackets/Teilnehmer-Sync, 15 neue Scorebars (DBFZ, UMvC3, GGST — 108 gesamt), Character-Packs in Scorebars, universelles Auto-Fit, VS Karriere/Verlauf & Dual-Framing, Einfach-Modus & 60s Schnellstart.'
      ],
      fr: [
        'Carrousel autonome de présentation Brackets : alterne automatiquement Bracket, Pools, Classement et Inscrits dans OBS avec minuteurs et attente intelligente de fin de défilement.',
        'Alternance en direct Drapeau ↔ Logo d’équipe : associe le tag du joueur aux logos locaux avec contrôles Zoom, X/Y, Inclinaison, Marge, limites recommandées et repli silencieux.',
        '7 langues complètes (EN, ES, JA, DE, FR, IT, PT-PT) : panneau, OBS Live Dock, tutoriels, 15 schémas SVG et tour Spotlight intégralement traduits sans badge Beta.',
        'Inclut toutes les avancées v3.1.x : unification Parry.gg, auto-sync 15 s Brackets/Inscrits, 15 nouveaux Scorebars (DBFZ, UMvC3, GGST — 108 au total), Packs de persos dans Scorebars, Auto-Fit universel, Palmarès/Historique & cadrage global VS, mode Simple et Démarrage rapide 60 s.'
      ],
      it: [
        'Carosello autonomo di presentazione Bracket: ruota automaticamente Bracket, Pools, Classifica e Iscritti su OBS con timer configurabili e attesa intelligente a fine scorrimento.',
        'Alternanza live Bandiera ↔ Logo Team/Sponsor: collega il tag del giocatore ai loghi locali con controlli di Zoom, Posizione X/Y, Inclinazione, Margine, limiti consigliati e fallback silenzioso.',
        '7 lingue complete (EN, ES, JA, DE, FR, IT, PT-PT): pannello, OBS Live Dock, tutorial, 15 diagrammi SVG e tour Spotlight tradotti al 100% senza badge Beta.',
        'Include tutte le novità v3.1.x: integrazione completa Parry.gg, auto-sync 15s Bracket/Iscritti, 15 nuovi Scorebar (DBFZ, UMvC3, GGST — 108 totali), Pack personaggi in Scorebar, Auto-Fit universale, Palmarès/Cronologia & inquadratura globale VS, Modalità Semplice e Avvio rapido 60s.'
      ],
      pt: [
        'Carrossel Autónomo de Apresentação em Brackets: alterna automaticamente entre Bracket, Pools, Classificação e Inscritos no OBS com temporizadores configuráveis e espera inteligente até ao fim da deslocação.',
        'Alternância em direto Bandeira ↔ Logo de Equipa/Patrocinador: associa a tag do jogador a logótipos locais com controlos de Zoom, Deslocação X/Y, Inclinação, Margem, limites recomendados e retorno silencioso à bandeira.',
        '7 Idiomas Completos (EN, ES, JA, DE, FR, IT, PT-PT): Painel de Controlo, OBS Live Dock, Tutoriais interativos, 15 diagramas SVG e Visitas Guiadas traduzidos a 100% em Português Europeu sem etiquetas Beta.',
        'Inclui todos os marcos da v3.1.x: unificação total do Parry.gg, sincronização automática a cada 15 s em Brackets/Inscritos, 15 novos Scorebars (DBFZ, UMvC3, GGST — 108 no total), Packs de Personagens em Scorebars, Auto-Fit universal, Palmarés/Histórico e enquadramento global em VS, Modo Simples e Início Rápido 60 s.'
      ]
    }
  },
  '3.1.5': {
    title: {
      en: 'Full Japanese UI, 15 New Presets, Parry.gg & Live Brackets Upgrade',
      es: 'Interfaz en Japonés, 15 Nuevos Presets, Parry.gg y Brackets en Tiempo Real',
      ja: '日本語UI完全対応・新プリセット15種・Parry.gg＆トーナメント表リアルタイム更新',
      de: 'Japanische & Deutsche UI, 15 neue Presets, Parry.gg & Live-Brackets',
      fr: 'Interfaces JP/DE/FR, 15 nouveaux presets, Parry.gg et Brackets en direct',
      it: 'Interfacce JP/DE/FR/IT, 15 nuovi preset, Parry.gg e Brackets in tempo reale',
      pt: 'Interfaces multi-idioma, 15 novos presets, Parry.gg e Brackets em tempo real'
    },
    items: {
      en: [
        'Parry.gg fully unified with Start.gg & Challonge: Apply to OBS, Brackets/Pools/Standings/Roster without DEMO, deduplicated seeds, official logo/avatar caching, and _manage URL support.',
        'Real-time Brackets & Roster sync: live match results and newly registered entrants update OBS automatically every 15s (zero-flicker background Auto 15s indicator) + sharper 100% text scale (up to 180%).',
        'Full Japanese (日本語) localization across Control Panel, OBS Live Dock, tutorials & diagrams + new language dropdown selector.',
        '15 new game scorebar presets (Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 & Guilty Gear -Strive-) with Overlay Studio backdrops.',
        'Universal long-name Auto-Fit across Scorebars (native, Smash & Custom), VS Splash, Results & Brackets + VS 1v1 Both-Characters Global framing (Zoom, Mirrored X, Y & Flip).',
        'Simple/Full Mode toggle, 60s Quick Start wizard, and 17 UX/UI polish fixes (OBS Dock, mobile LAN remote, hotkeys & safety confirmations).'
      ],
      es: [
        'Parry.gg unificado al 100 % con Start.gg y Challonge: Carga a OBS, Brackets/Grupos/Clasificación/Inscritos sin DEMO, seeds sin duplicar, logos/avatares cacheados y soporte de URLs _manage.',
        'Brackets e Inscritos en tiempo real: resultados y nuevos inscritos se actualizan solos en OBS cada 15s sin parpadeos (píldora Auto 15s) + escala 100 % más grande y legible (tope 180 %).',
        'Traducción completa al japonés (日本語) en Panel, OBS Live Dock, tutoriales y diagramas + nuevo desplegable de idiomas.',
        '15 nuevos presets de scorebars (Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 y Guilty Gear -Strive-) con sus fondos en Overlay Studio.',
        'Auto-Fit automático de nombres largos en Marcadores (nativos, Smash y Custom), VS Splash, Resultados y Brackets + control global de Ambos Personajes en VS 1v1 (Zoom, Espejo X, Y y Voltear).',
        'Modo Simple/Completo, asistente Inicio Rápido 60s y 17 mejoras UX/UI (OBS Dock, mando móvil LAN, atajos y confirmaciones de seguridad).'
      ],
      ja: [
        'Parry.gg 連携を Start.gg・Challonge と完全統合：OBS反映、トーナメント表/プール/順位/参加者一覧のDEMO化解消、重複シード修正、公式ロゴ取得、_manage URL対応。',
        'トーナメント表＆参加者一覧のリアルタイム更新：15秒ごとの裏同期（点滅なしの Auto 15s 表示）で試合結果や新規参加者をOBSへ自動反映＋標準文字サイズを1.3倍に拡大（最大180%）。',
        'コントロールパネル・OBSライブドック・チュートリアル・図解の完全日本語化と、言語切替ドロップダウンを導入。',
        '新作スコアバー15種（DBFZ / UMvC3 / GGST 各5種）とオーバーレイスタジオ用ゲーム背景を追加。',
        '長いプレイヤー名の自動フィット（スコアバー・カスタム・VS・リザルト・トーナメント表）と、VS 1v1の両キャラ一括ズーム/X軸ミラー/Y位置調整を追加。',
        'シンプル/フルモード切替、60秒クイックスタート、および17項目のUX/UI改善を実装。'
      ],
      de: [
        'Parry.gg vollständig mit Start.gg & Challonge vereint: OBS-Übernahme, Brackets/Pools/Platzierungen/Teilnehmer ohne DEMO, deduplizierte Seeds, offizielles Logo-/Avatar-Caching und _manage-URL-Support.',
        'Echtzeit-Brackets & Teilnehmer-Sync: Live-Ergebnisse und neue Anmeldungen aktualisieren OBS automatisch alle 15 s ohne Flackern (Auto-15s-Anzeige) + schärfere 100-%-Textskala (bis 180 %).',
        'Vollständige Lokalisierung (EN / ES / JA / DE / FR) für Control Panel, OBS Live Dock, Tutorials & SVG-Diagramme + skalierbares Sprach-Dropdown.',
        '15 neue Scorebar-Presets (Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 & Guilty Gear -Strive-) inkl. Hintergründen im Overlay Studio.',
        'Universelles Auto-Fit für lange Namen in Scorebars (nativ, Smash & Custom), VS Splash, Ergebnissen & Brackets + globales Framing für beide Charaktere in VS 1v1 (Zoom, gespiegeltes X, Y & Spiegeln).',
        'Einfach-/Vollständig-Modus, Schnellstart 60s und 17 UX/UI-Verbesserungen (OBS-Dock, mobiles LAN-Remote, Hotkeys & Sicherheitsabfragen).'
      ],
      fr: [
        'Parry.gg entièrement unifié avec Start.gg et Challonge : envoi vers OBS, Brackets/Pools/Classement/Inscrits sans DEMO, Seeds dédupliqués, cache officiel des logos/avatars et prise en charge des URL _manage.',
        'Synchronisation en temps réel des Brackets et Inscrits : les résultats et nouveaux inscrits se mettent à jour automatiquement dans OBS toutes les 15 s sans scintillement (badge Auto 15 s) + échelle de texte 100 % plus nette (jusqu’à 180 %).',
        'Localisation complète (EN / ES / JA / DE / FR) du panneau de contrôle, de l’OBS Live Dock, des tutoriels et des schémas SVG + menu déroulant des langues.',
        '15 nouveaux presets de Scorebars (Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 et Guilty Gear -Strive-) avec leurs arrière-plans dans Overlay Studio.',
        'Auto-Fit universel pour les pseudos longs dans les Scorebars (natifs, Smash et personnalisés), VS Splash, Résultats et Brackets + cadrage global des deux personnages en VS 1v1 (Zoom, X miroir, Y et retournement).',
        'Bascule Simple/Complet, Démarrage rapide 60 s et 17 améliorations UX/UI (OBS Live Dock, télécommande mobile LAN, raccourcis et confirmations de sécurité).'
      ],
      it: [
        'Parry.gg completamente unificato con Start.gg e Challonge: invio a OBS, Brackets/Pools/Classifica/Iscritti senza DEMO, Seed deduplicati, cache ufficiale di loghi/avatar e supporto URL _manage.',
        'Sincronizzazione in tempo reale di Brackets e Iscritti: risultati e nuovi iscritti si aggiornano automaticamente in OBS ogni 15 s senza sfarfallii (badge Auto 15s) + scala testo 100% più nitida (fino a 180%).',
        'Localizzazione completa (EN / ES / JA / DE / FR / IT) di pannello di controllo, OBS Live Dock, tutorial e schemi SVG + menu a discesa delle lingue.',
        '15 nuovi preset di Scorebar (Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 e Guilty Gear -Strive-) con relativi sfondi in Overlay Studio.',
        'Auto-Fit universale per nomi lunghi in Scorebar (native, Smash e personalizzate), VS Splash, Risultati e Brackets + inquadratura globale di entrambi i personaggi in VS 1v1 (Zoom, X specchiato, Y e rifletti).',
        'Modalità Semplice/Completo, Avvio rapido 60s e 17 miglioramenti UX/UI (OBS Live Dock, telecomando mobile LAN, scorciatoie e conferme di sicurezza).'
      ],
      pt: [
        'Parry.gg totalmente unificado com Start.gg e Challonge: envio para OBS, Brackets/Pools/Classificação/Inscritos sem DEMO, Seeds sem duplicados, cache oficial de logótipos/avatares e suporte de URLs _manage.',
        'Sincronização em tempo real de Brackets e Inscritos: resultados e novos inscritos atualizam automaticamente no OBS a cada 15 s sem cintilação (indicador Auto 15 s) + escala de texto 100% mais nítida (até 180%).',
        'Localização completa (EN / ES / JA / DE / FR / IT / PT) no Painel de Controlo, OBS Live Dock, tutoriais e diagramas SVG + menu pendente de idiomas.',
        '15 novos presets de Scorebars (Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 e Guilty Gear -Strive-) com fundos no Overlay Studio.',
        'Auto-Fit universal para nomes longos em Scorebars (nativos, Smash e personalizados), VS Splash, Resultados e Brackets + enquadramento global de ambos os personagens em VS 1v1 (Zoom, X em espelho, Y e inverter).',
        'Modo Simples/Completo, assistente Início Rápido 60 s e 17 melhorias UX/UI (OBS Live Dock, comando móvel LAN, atalhos e confirmações de segurança).'
      ]
    }
  },
  '3.1.0': {
    title: {
      en: 'OBS Live Dock, VS Splash Career & History, Parry.gg & Top 12 Teams',
      es: 'OBS Live Dock, Palmarés e Historial VS, Parry.gg y Equipos Top 12',
      ja: 'OBS ライブドック・VS画面 大会実績/対戦履歴・Parry.gg・Top 12 チーム対応',
      de: 'OBS Live Dock, VS-Karriere & Verlauf, Parry.gg & Top-12-Teams',
      fr: 'OBS Live Dock, Palmarès et Historique VS, Parry.gg et équipes Top 12',
      it: 'OBS Live Dock, Palmarès e Cronologia VS, Parry.gg e team Top 12',
      pt: 'OBS Live Dock, Palmarés e Histórico VS, Parry.gg e Equipas Top 12'
    },
    items: {
      en: [
        'Customizable OBS Live Dock (/dock.html) + live configurator in OBS & LAN with real-time tournament queue sync, saved players dropdown, @handle, and regional flags.',
        'VS Splash Pro: Career Results with official Start.gg event logos, Current Tournament Match History, adaptive theme styling, free 2D drag, and bottom-center event logo.',
        'Top 8 / Top 12 Results: multi-character team support (2v2 / 3v3 KOF), national/custom flag card backdrops with opacity control, and unclipped Top 12 framing.',
        'Native zero-dependency Parry.gg tournament integration alongside Start.gg & Challonge.',
        'Sharable My Presets export/import (.fgcpreset.json / .fgcpack.json), Pirate & Meme flags, and Version "What\'s New" summary modal.'
      ],
      es: [
        'Panel Acoplable OBS (/dock.html) personalizable desde OBS y LAN con cola de torneo en vivo, desplegable de jugadores guardados, @usuario y banderas regionales.',
        'Pantalla VS Pro: Palmarés con logos oficiales de Start.gg, historial de combates del torneo actual, estilo adaptable al diseño, movimiento libre 2D y logo abajo-centro.',
        'Resultados Top 8 / Top 12: soporte multi-personaje (2v2 / 3v3 KOF), banderas de fondo en tarjetas con control de opacidad y encuadre Top 12 sin recortes.',
        'Integración nativa sin dependencias con Parry.gg junto a Start.gg y Challonge.',
        'Exportación/importación compartible en Mis Presets (.fgcpreset.json / .fgcpack.json), bandera pirata/memes y resumen de novedades por versión.'
      ],
      ja: [
        'カスタマイズ可能な OBS ライブドック (/dock.html) とライブ設定ツールを追加。大会キューのリアルタイム同期、登録プレイヤー一覧、@アカウント編集、地域旗に対応。',
        'VS画面 Pro: Start.gg 公式大会ロゴ付きの大会実績、今大会の対戦履歴、デザイン自動連動スタイル、自由な2D移動、中央下部の大会ロゴ配置に対応。',
        'Top 8 / Top 12 リザルト: マルチキャラチーム表示 (2v2 / KOF 3v3)、不透明度調整付きの国旗カード背景、見切れ防止の Top 12 フレーミングに対応。',
        'Start.gg・Challonge に加え、ゼロ依存の Parry.gg 大会連携をネイティブ実装。',
        'マイプリセットの共有エクスポート/インポート (.fgcpreset.json / .fgcpack.json)、海賊旗・ミーム旗、バージョン更新内容モーダルと日本語UIを追加。'
      ],
      de: [
        'Anpassbares OBS Live Dock (/dock.html) + Live-Konfigurator in OBS & LAN mit Echtzeit-Turnier-Queue, gespeicherter Spielerliste, @Handle und Regionsflaggen.',
        'VS Splash Pro: Karriere-Ergebnisse mit offiziellen Start.gg-Event-Logos, aktueller Turnier-Match-Verlauf, adaptives Theme-Styling, freies 2D-Verschieben und zentriertes Event-Logo.',
        'Top-8-/Top-12-Ergebnisse: Multi-Charakter-Teams (2v2 / 3v3 KOF), Länder-/Meme-Flaggen als Kartenhintergrund mit Deckkraft-Regler und unbeschnittenes Top-12-Framing.',
        'Native, abhängigkeitsfreie Parry.gg-Turnierintegration neben Start.gg & Challonge.',
        'Teilbarer Export/Import in „Meine Presets“ (.fgcpreset.json / .fgcpack.json), Piraten-/Meme-Flaggen und „Neuigkeiten“-Versionsübersicht.'
      ],
      fr: [
        'OBS Live Dock personnalisable (/dock.html) + configurateur en direct dans OBS et LAN avec file de tournoi en temps réel, liste déroulante des joueurs enregistrés, @handle et drapeaux régionaux.',
        'VS Splash Pro : Palmarès avec logos officiels Start.gg, historique des matchs du tournoi en cours, style adaptatif, déplacement 2D libre et logo d’événement centré en bas.',
        'Résultats Top 8 / Top 12 : équipes multi-personnages (2v2 / 3v3 KOF), drapeaux nationaux/mèmes en fond de carte avec opacité réglable et cadrage Top 12 sans rognage.',
        'Intégration native sans dépendance de Parry.gg aux côtés de Start.gg et Challonge.',
        'Export/import partageable dans « Mes Presets » (.fgcpreset.json / .fgcpack.json), drapeaux pirate/mèmes et fenêtre « Nouveautés » par version.'
      ],
      it: [
        'OBS Live Dock personalizzabile (/dock.html) + configuratore live in OBS e LAN con coda torneo in tempo reale, menu giocatori salvati, @handle e bandiere regionali.',
        'VS Splash Pro: Palmarès con loghi ufficiali Start.gg, cronologia match del torneo in corso, stile adattivo al tema, spostamento 2D libero e logo evento centrato in basso.',
        'Risultati Top 8 / Top 12: supporto team multi-personaggio (2v2 / 3v3 KOF), bandiere nazionali/meme come sfondo scheda con controllo opacità e inquadratura Top 12 senza tagli.',
        'Integrazione nativa senza dipendenze con Parry.gg insieme a Start.gg e Challonge.',
        'Esportazione/importazione condivisibile in «I miei preset» (.fgcpreset.json / .fgcpack.json), bandiere pirata/meme e finestra «Novità» per versione.'
      ],
      pt: [
        'OBS Live Dock personalizável (/dock.html) + configurador em direto em OBS e LAN com fila de torneio em tempo real, lista pendente de jogadores guardados, @handle e bandeiras regionais.',
        'VS Splash Pro: Palmarés com logótipos oficiais do Start.gg, histórico de combates do torneio atual, estilo adaptável ao tema, movimento 2D livre e logótipo do evento centrado em baixo.',
        'Resultados Top 8 / Top 12: suporte de equipas multipersonagem (2v2 / 3v3 KOF), bandeiras nacionais/meme como fundo de cartão com controlo de opacidade e enquadramento Top 12 sem cortes.',
        'Integração nativa sem dependências com Parry.gg a par de Start.gg e Challonge.',
        'Exportação/importação partilhável em «Os Meus Presets» (.fgcpreset.json / .fgcpack.json), bandeiras pirata/meme e janela «Novidades» por versão.'
      ]
    }
  },
  '3.0.0': {
    title: {
      en: 'Overlay Studio, Live Piece Recoloring & Broadcast Suite v3.0',
      es: 'Overlay Studio, Recoloreado en Vivo y Suite de Retransmisión v3.0',
      ja: 'オーバーレイスタジオ・リアルタイムパーツ色変更＆配信スイート v3.0',
      de: 'Overlay Studio, Live-Umfärbung & Broadcast-Suite v3.0',
      fr: 'Overlay Studio, recoloration en direct et suite broadcast v3.0',
      it: 'Overlay Studio, ricolorazione live e suite broadcast v3.0',
      pt: 'Overlay Studio, Recoloração em Direto e Suite Broadcast v3.0'
    },
    items: {
      en: [
        'FGC Overlay Studio: build custom PNG/SVG scorebars visually with live reactive piece recoloring, grouped drag, and 1-click Save/Restore.',
        '93 built-in multi-game HUD-calibrated scorebars, 48 VS Splash designs, 38 Results layouts, and Live Brackets.',
        '1-click portable .fgcpack.zip export/import and Adobe Photoshop Auto-Exporter script.'
      ],
      es: [
        'FGC Overlay Studio: crea marcadores propios con piezas PNG/SVG, recoloreado reactivo en vivo, arrastre en grupo y guardado/restauración en 1 clic.',
        '93 marcadores calibrados para múltiples juegos, 48 pantallas VS, 38 diseños de Resultados y Brackets en vivo.',
        'Exportación/importación portátil .fgcpack.zip en 1 clic y script auto-exportador para Adobe Photoshop.'
      ],
      ja: [
        'FGC オーバーレイスタジオ: PNG/SVGパーツでカスタムスコアバーを視覚的に作成。リアルタイム色変更、グループドラッグ、1クリック保存・復元に対応。',
        '主要格闘ゲーム向け93種のスコアバー、48種のVS画面、38種のリザルトデザイン、ライブトーナメント表を搭載。',
        '1クリックで共有できる .fgcpack.zip の書き出し/読み込みと Adobe Photoshop 自動書き出しスクリプトを同梱。'
      ],
      de: [
        'FGC Overlay Studio: Erstelle eigene PNG-/SVG-Scorebars visuell mit reaktiver Live-Umfärbung, Gruppen-Drag und 1-Klick-Speichern/-Wiederherstellen.',
        '93 integrierte, HUD-kalibrierte Multi-Game-Scorebars, 48 VS-Splash-Designs, 38 Ergebnis-Layouts und Live-Brackets.',
        'Portabler 1-Klick-.fgcpack.zip-Export/-Import und Auto-Exporter-Skript für Adobe Photoshop.'
      ],
      fr: [
        'FGC Overlay Studio : créez vos propres Scorebars PNG/SVG visuellement avec recoloration réactive en direct, déplacement groupé et sauvegarde/restauration en 1 clic.',
        '93 Scorebars multi-jeux calibrées sur les HUD, 48 designs VS Splash, 38 mises en page de Résultats et Brackets en direct.',
        'Export/import portable .fgcpack.zip en 1 clic et script d’export automatique pour Adobe Photoshop.'
      ],
      it: [
        'FGC Overlay Studio: crea le tue Scorebar PNG/SVG visivamente con ricolorazione reattiva live, trascinamento di gruppo e salvataggio/ripristino in 1 clic.',
        '93 Scorebar multi-gioco calibrate sugli HUD, 48 design VS Splash, 38 layout Risultati e Brackets in tempo reale.',
        'Esportazione/importazione portatile .fgcpack.zip in 1 clic e script di esportazione automatica per Adobe Photoshop.'
      ],
      pt: [
        'FGC Overlay Studio: cria os teus próprios Scorebars PNG/SVG visualmente com recoloração reativa em direto, arrasto em grupo e guardar/repor num só clique.',
        '93 Scorebars multijogo calibrados para HUD, 48 designs VS Splash, 38 esquemas de Resultados e Brackets em tempo real.',
        'Exportação/importação portátil .fgcpack.zip num só clique e script de exportação automática para Adobe Photoshop.'
      ]
    }
  }
};

function summarizeReleaseNotesMarkdown(raw, maxItems = 6) {
  const lines = String(raw || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const seen = new Set();
  let inCode = false;

  const cleanLine = (str) => String(str || '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')                 // strip images/badges
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')              // markdown links -> label
    .replace(/`([^`]+)`/g, '$1')                          // inline code
    .replace(/\*\*([^*]+)\*\*/g, '$1')                    // bold
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')                        // italic
    .replace(/<[^>]+>/g, '')                              // inline html
    .replace(/\s+/g, ' ')
    .trim();

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (trimmed.startsWith('```')) { inCode = !inCode; continue; }
    if (inCode || !trimmed) continue;
    if (/^[-*_]{3,}$/.test(trimmed)) continue;
    if (/^\|/.test(trimmed)) continue; // skip markdown tables
    if (/^!\[/.test(trimmed)) continue; // skip standalone badges/screenshots

    // Prefer explicit bullet items (-, *, •)
    const bulletMatch = trimmed.match(/^(?:[-*•]|(?:\d+\.))\s+(.+)$/);
    if (bulletMatch) {
      const cleaned = cleanLine(bulletMatch[1]);
      if (cleaned.length >= 12 && !/^full changelog/i.test(cleaned)) {
        const key = cleaned.toLowerCase().slice(0, 48);
        if (!seen.has(key)) {
          seen.add(key);
          out.push(cleaned.length > 165 ? `${cleaned.slice(0, 162)}…` : cleaned);
        }
      }
      if (out.length >= maxItems) break;
    }
  }

  // Fallback: if release had paragraphs/headings instead of bullets, take top meaningful lines
  if (!out.length) {
    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith('```') || /^!\[/.test(trimmed) || /^[-*_]{3,}$/.test(trimmed)) continue;
      const cleaned = cleanLine(trimmed.replace(/^#{1,6}\s+/, ''));
      if (cleaned.length >= 16) {
        out.push(cleaned.length > 165 ? `${cleaned.slice(0, 162)}…` : cleaned);
        if (out.length >= maxItems) break;
      }
    }
  }
  return out;
}
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '0.0.0.0';
const DATA_DIR = process.env.FGC_DATA_DIR ? path.resolve(process.env.FGC_DATA_DIR) : path.join(ROOT_DIR, 'data');
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const PLAYERS_FILE = path.join(DATA_DIR, 'players.json');
const PRESETS_FILE = path.join(DATA_DIR, 'presets.json');
const INTEGRATIONS_FILE = path.join(DATA_DIR, 'integrations.json');
const TOURNAMENT_SYNC_FILE = path.join(DATA_DIR, 'tournament-sync.json');
const HISTORY_FILE = path.join(DATA_DIR, 'history.json');
const UI_PREFS_FILE = path.join(DATA_DIR, 'ui-prefs.json');
const STARTGG_PLAYER_CACHE_FILE = path.join(DATA_DIR, 'startgg-player-cache.json');
const FONTS_DIR = path.join(DATA_DIR, 'fonts');
const FONTS_FILE = path.join(FONTS_DIR, 'fonts.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(FONTS_DIR, { recursive: true });
const assets = createAssetManager(DATA_DIR);
const flagMgr = createFlagManager(__dirname, DATA_DIR);
const sfxMgr = createSfxManager(DATA_DIR);
const tbMgr = createTeamBattleManager(DATA_DIR);
const customOvMgr = createCustomOverlayManager(DATA_DIR);

export const DEFAULT_VS = {
  visible: true,
  viewMode: '1v1',             // '1v1' | 'matchup-2x2' | 'team-battle' | 'history'
  modeProfiles: {},            // Independent saved visual profiles for '1v1' vs 'matchup-2x2' so switching modes never overwrites the other!
  matchupTheme: 'sync-vs',     // 'sync-vs' (follows active VS Splash Design + Custom Colors!) | 'matchup-battle-coliseum' | 'matchup-editorial-light' | 'matchup-obsidian-pro' | 'matchup-evo-blue' | 'matchup-neon-clash'
  matchupBoardPreset: 'opening', // 'opening' | 'quarters' | 'finals' | 'custom'
  matchupCustomSlots: ['wsf1', 'wsf2', 'lr1_1', 'lr1_2'],
  matchupShowScore: true,
  matchupShowSeeds: true,
  matchupShowHandles: true,
  matchupGlobalY: 0,           // -550..+350 px global vertical shift for all 8 Matchups 2x2 renders
  matchupGlobalX: 0,           // -350..+350 px global horizontal shift for all 8 Matchups 2x2 renders
  matchupGlobalScale: 100,     // 40..350 % global zoom for all 8 Matchups 2x2 renders
  matchupArtPos: {},           // keyed by `${slotId}_p1` | `${slotId}_p2` -> { x, y, scale, flip }
  matchupCardBg: '',           // '' = follow active VS Design / theme
  matchupCardBorder: '',       // '' = follow active VS Design / theme
  matchupWinColor: '',         // '' = follow P1 / theme
  matchupLosColor: '',         // '' = follow P2 / theme
  matchupVsBadgeBg: '',        // '' = follow P1->P2 / emblem
  matchupCardRadius: -1,       // -1 = auto (12px), else 0..28px
  matchupShellOpacity: 72,     // 0..100% shell panel backdrop opacity over VS Design stage
  source: 'current',           // 'current' | 'next' | 'custom'
  design: 'arcade-pop',        // 42 built-in broadcast designs from vs-designs.js
  game: 'tekken8',
  pack: 'full',
  autoSyncPackToDesign: true,
  packPinnedManually: false,
  preferredPackByGame: {},
  avatarMode: 'hero-fallback', // 'badge' | 'hero-fallback' | 'portrait-hero' | 'off'
  bgMode: 'theme',             // 'theme' | 'custom' | 'transparent'
  bgColor1: '#f5b800',
  bgColor2: '#10131e',
  p1Color: '#ff512f',
  p2Color: '#2563eb',
  accentColor: '',             // '' = design theme default
  // Animated Pattern Studio
  pattern: 'theme',            // 'theme' | 'symbols' | 'grid' | 'halftone' | 'diagonal' | 'hex' | 'chevrons' | 'rings' | 'stars' | 'none'
  patternSpeed: 40,            // 0 (static) .. 100 (fast)
  patternDir: 'diag-dr',       // 'diag-dr' | 'up' | 'down' | 'left' | 'right' | 'diag-ul'
  patternOpacity: -1,          // -1 = theme default, else 0..80 %
  patternScale: 100,           // 50..200 %
  // Architectural Frame, Neon Borders & 4-Side Stylized Edge Bands
  splitOverride: 'theme',      // 'theme' | 'vertical' | 'diag-left' | 'diag-right' | 'chevron' | 'horizon' | 'framed-cards' | 'radial-clash' | 'triple-stripe' | 'minimal-clean'
  frameStyle: 'theme',         // 'theme' | 'arcade-teeth' | 'cyber-corners' | 'cinematic-bars' | 'double-gold' | 'hazard-tape' | 'manga-ink' | 'neon-tube' | 'dual-neon' | 'tech-bezel' | 'minimal-line' | 'none'
  frameColor: '',              // '' = design theme default
  frameAccent: '',             // '' = design theme default
  frameThickness: 0,           // 0 = theme default, else 2..36 px
  frameInset: -1,              // -1 = theme default, else 0..48 px
  frameOpacity: 100,           // 10..100 %
  frameGlow: 'theme',          // 'theme' | 'none' | 'subtle' | 'neon' | 'dual-neon' | 'pulse'
  bandTop: false,
  bandBottom: false,
  bandLeft: false,
  bandRight: false,
  bandStyle: 'solid-trim',     // 'solid-trim' | 'arcade-notch' | 'neon-rail' | 'hazard' | 'cyber-tech' | 'gradient-glow' | 'glass-bar'
  bandColor: '',               // '' = dark auto / theme
  bandAccent: '',              // '' = accent / P1-P2 split
  bandDualSideColor: true,     // Left=P1, Right=P2, Top/Bottom=P1->P2 gradient accent
  bandThickness: 28,           // 6..96 px
  bandOpacity: 95,             // 15..100 %
  bandGlow: 'subtle',          // 'none' | 'subtle' | 'neon' | 'pulse'
  bandAnim: 'none',            // 'none' | 'scroll' | 'pulse' | 'shimmer'
  // Header Studio (Full Colors, Shape, Size, Position, Internal Order)
  headerStyle: 'theme',        // 'theme' | 'trapezoid' | 'floating-pill' | 'full-ribbon' | 'hex-crest' | 'minimal-text' | 'skew-tag' | 'notched-bar' | 'cyber-bar' | 'none'
  headerScale: 100,            // 60..160 %
  headerOffsetY: 0,            // 0..320 px
  headerOffsetX: 0,            // -600..600 px
  headerAlign: 'center',       // 'center' | 'left' | 'right'
  headerWidth: 0,              // 0 = auto, else 320..1920 px
  headerOpacity: 100,          // 15..100 %
  headerSurface: 'theme',      // 'theme' | 'solid' | 'gradient' | 'glass' | 'metallic'
  headerBgColor: '',           // '' = theme default
  headerBgColor2: '',          // '' = theme/solid default
  headerTextColor: '',         // '' = theme default
  headerEyebrowColor: '',      // '' = accent default
  headerBorderColor: '',       // '' = accent default
  headerBorderWidth: -1,       // -1 = theme default, else 0..12 px
  headerRadius: -1,            // -1 = theme default, else 0..40 px
  headerFontSize: 100,         // 65..150 %
  headerFormatBg: '',          // '' = accent default
  headerFormatText: '',        // '' = #090b10
  headerGlow: 'none',          // 'none' | 'subtle' | 'neon' | 'pulse'
  headerOrder: 'eyebrow-top',  // 'eyebrow-top' | 'eyebrow-bottom' | 'inline'
  headerFormatPos: 'right',    // 'right' | 'left' | 'hidden'
  showEyebrow: true,
  showSubtitle: true,
  // Center Divider Studio (with animated scrolling contents!)
  dividerStyle: 'theme',       // 'theme' | 'x-tape' | 'chevron-stream' | 'hazard-scroll' | 'energy-beam' | 'lightning-crack' | 'scan-rail' | 'ticker-vs' | 'solid-glow' | 'hairline' | 'none'
  dividerAnim: 'theme',        // 'theme' | 'scroll-down' | 'scroll-up' | 'pulse' | 'shimmer' | 'static'
  dividerSpeed: 45,            // 0 (static) .. 100 (fast)
  dividerWidth: 0,             // 0 = theme default, else 2..64 px
  dividerTilt: null,           // null = theme default, else -20..20 deg
  dividerColor: '',            // '' = theme default
  dividerColor2: '',           // '' = theme secondary/border color
  dividerGlow: 'theme',        // 'theme' | 'none' | 'subtle' | 'neon' | 'intense'
  dividerOpacity: 100,         // 10..100 %
  dividerOffsetX: 0,           // -200..200 px
  // Center VS Emblem Studio
  emblemStyle: 'theme',        // 'theme' | 'winged' | 'diamond-shield' | 'circle-ring' | 'hex-core' | 'comic-burst' | 'pill-tag' | 'monolith' | 'slash-bolt' | 'minimal-text' | 'none'
  emblemText: 'VS',
  emblemScale: 100,            // 50..180 %
  emblemOffsetX: 0,            // -300..300 px
  emblemOffsetY: 0,            // -300..300 px
  emblemRotate: 0,             // -35..35 deg
  emblemAnim: 'theme',         // 'theme' | 'none' | 'float' | 'pulse' | 'glitch' | 'spin-ring'
  emblemBgColor: '',           // '' = theme default
  emblemTextColor: '',         // '' = theme default
  emblemStrokeColor: '',       // '' = theme default
  emblemGlow: 'theme',         // 'theme' | 'none' | 'subtle' | 'neon' | 'intense'
  // Nameplates, Internal Layout/Order, Flag-BG Fade Studio & Typography
  plateStyle: 'theme',         // 'theme' | 'arcade-box' | 't8-blade' | 'glass-pill' | 'floating-clean' | 'corner-ribbon' | 'hex-plate' | 'comic-skew' | 'stacked-banner' | 'luxury-thin' | 'none'
  plateBottom: -1,             // -1 = theme default, else 0..450 px
  plateEdgeX: -1,              // -1 = theme default (62px), else 0..240 px
  plateWidth: 790,             // 420..920 px
  plateMinHeight: 0,           // 0 = auto, else 80..220 px
  plateScale: 100,             // 65..140 %
  plateOpacity: 96,            // 15..100 %
  plateSkew: null,             // null = theme default, else -18..18 deg
  plateSurface: 'theme',       // 'theme' | 'solid' | 'gradient' | 'glass' | 'metallic'
  plateBgColor: '',            // '' = theme default
  plateBgColor2: '',           // '' = theme/solid default
  plateTextColor: '',          // '' = theme default
  plateSponsorColor: '',       // '' = accent default
  plateBorderColor: '',        // '' = theme default
  plateBorderWidth: -1,        // -1 = theme default, else 0..14 px
  plateRadius: -1,             // -1 = theme default, else 0..40 px
  plateGlow: 'none',           // 'none' | 'subtle' | 'neon' | 'pulse'
  plateShadow: 65,             // 0..100 %
  plateScoreBg: '',            // '' = P1/P2 color default
  plateScoreText: '',          // '' = #ffffff
  plateAlign: 'auto',          // 'auto' | 'left' | 'center' | 'right' | 'inner'
  plateScorePos: 'inner',      // 'inner' | 'outer' | 'floating-top' | 'inline'
  plateAvatarPos: 'outer',     // 'outer' | 'inner'
  plateInfoOrder: 'meta-name-char',       // 'meta-name-char' | 'name-meta-char' | 'char-name-meta' | 'name-char-meta'
  plateMetaOrder: 'flags-sponsor-bracket', // 'flags-sponsor-bracket' | 'sponsor-flags-bracket' | 'bracket-sponsor-flags' | 'flags-bracket-sponsor'
  plateFlagPos: 'meta',        // 'meta' | 'outer-strip' | 'inner-strip' | 'bg-only'
  plateFlagBg: 'off',          // 'off' | 'fade-out' | 'fade-in' | 'full-blend' | 'diagonal-fade' | 'dual-split'
  plateFlagBgSource: 'country', // 'country' | 'region' | 'both'
  plateFlagBgOpacity: 45,      // 10..100 %
  plateFlagBgFadeStart: 20,    // 0..80 %
  plateFlagBgFadeEnd: 92,      // 25..100 %
  plateFlagBgAngle: 0,         // -45..45 deg
  plateFlagBgZoom: 115,        // 100..220 %
  plateFlagBgBlur: 0,          // 0..16 px
  plateFlagBgBlend: 'normal',  // 'normal' | 'soft-light' | 'overlay' | 'screen' | 'luminosity'
  plateFlagBgAnim: 'none',     // 'none' | 'fade-in' | 'wave-drift' | 'shimmer'
  fontDisplay: 'theme',        // 'theme' | Google font name | Custom PC Font
  nameScale: 100,              // 65..150 %
  sponsorScale: 100,           // 60..160 %
  charNameScale: 100,          // 60..160 %
  scoreScale: 100,             // 65..150 %
  flagMode: 'both',            // 'both' | 'country' | 'region' | 'none' (supports Region-Only!)
  flagSize: 100,               // 70..150 %
  flagWatermarkOpacity: -1,    // -1 = theme default, else 0..60 %
  // Branding & Info Toggles
  eyebrow: 'UP NEXT',
  subtitle: '',
  showFlags: true,
  showH2H: true,
  showSponsor: true,
  showBracket: true,
  showSeed: true,
  showCharName: true,
  showLogo: true,
  autoEventLogo: true,         // Auto-load tournament logo from Start.gg / Challonge / Demo
  showScore: false,
  logoUrl: '',
  logoSource: '',              // '' | 'auto' | 'manual'
  logoTournamentSlug: '',
  logoScale: 100,              // 50..180 %
  logoPos: 'bottom-center',    // 'bottom-center' (clean default!) | 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right'
  h2hOffsetY: 84,              // 20..240 px from bottom
  // Millimeter Character Framing & Custom 1v1 Images
  p1CustomImage: '',           // '' = active game/pack character render, else /media/vs-art/...
  p2CustomImage: '',           // '' = active game/pack character render, else /media/vs-art/...
  assetVersion: 0,             // Bumped on custom render upload/delete to refresh live OBS renders instantly
  p1Flip: false,
  p2Flip: true,
  p1Zoom: 150,
  p2Zoom: 150,
  p1OffsetX: 0,                // -300..300 px
  p2OffsetX: 0,                // -300..300 px
  p1OffsetY: 0,                // -260..260 px
  p2OffsetY: 0,                // -260..260 px
  charShadow: 60,              // 0..100 %
  charIdleAnim: 'none',        // 'none' | 'breathe' | 'float'
  // OBS Scene Entry & Ambient FX
  entryAnim: 'slam-split',     // 10 choreography styles
  entrySpeed: 100,             // 40..200 %
  ambientAnim: 'theme',        // 'theme' | 'none' | 'pulse-glow' | 'shimmer-sweep' | 'energy-sparks' | 'spotlight-sway' | 'scanline-crt'
  introNonce: 0,
  customMatch: {
    round: 'GRAND FINALS',
    format: 'FT3',
    p1: { name: 'PLAYER 1', sponsor: '', flag: '', region: '', bracket: '', seed: '', character: '', avatar: '', score: 0 },
    p2: { name: 'PLAYER 2', sponsor: '', flag: '', region: '', bracket: '', seed: '', character: '', avatar: '', score: 0 }
  },
  // Team Battle → 1v1 VS Integration (Auto Next Match Ribbon & Team Score Pill when Team Battle is active!)
  tbShowNextOn1v1: true,
  tbShowScoreOn1v1: true,
  tb1v1BarOffsetX: 0,
  tb1v1BarOffsetY: 0,
  nextMatch: null,
  // Competitive Intelligence Modules (A: Career Results | B: Current Tournament Match History)
  // Both OFF by default so standard VS Splash stays clean until explicitly enabled!
  showPalmares: false,
  palmaresMode: 'best',              // 'best' | 'recent'
  palmaresMax: 5,                    // 1..6 visible career results per player
  palmaresFilterGame: false,         // Filter Start.gg recentStandings to active event videogameId
  palmaresLayout: 'side-panel',      // 'side-panel' (default top-outer stack) | 'cards' | 'compact-pills'
  palmaresShowLogo: true,            // Integrate official Start.gg event logo into each career card
  palmaresShowDate: true,
  palmaresShowGame: false,
  palmaresOffsetX: 0,                // -400..600 px free horizontal placement
  palmaresOffsetY: 0,                // -240..650 px free vertical placement
  palmaresScale: 100,                // 70..135 %
  palmaresStyleMode: 'theme',        // 'theme' (adapts to loaded VS design) | 'solid' | 'glass' | 'gradient' | 'minimal'
  palmaresFont: 'theme',             // 'theme' | custom/Google font name
  palmaresBgColor: '',               // '' = follow active VS design
  palmaresTextColor: '',             // '' = follow active VS design
  palmaresBorderColor: '',           // '' = follow active VS design
  palmaresOpacity: 92,               // 20..100 %
  palmaresRadius: -1,                // -1 = follow active VS design, else 0..24 px
  showMatchHistory: false,
  matchHistoryMax: 3,                // 1..6 recent completed tournament matches per player
  matchHistoryLayout: 'above-plate', // 'above-plate' (default right above plates) | 'below-plate' | 'side-panel'
  matchHistoryStyle: 'theme',        // 'theme' (adapts to loaded VS design) | 'broadcast' | 'glass-card' | 'minimal'
  matchHistoryOffsetX: 0,            // -400..600 px free horizontal placement
  matchHistoryOffsetY: 0,            // -400..400 px free vertical placement
  matchHistoryScale: 100,            // 70..135 %
  matchHistoryFont: 'theme',         // 'theme' | custom/Google font name
  matchHistoryBgColor: '',           // '' = follow active VS design
  matchHistoryTextColor: '',         // '' = follow active VS design
  matchHistoryBorderColor: '',       // '' = follow active VS design
  matchHistoryWinColor: '',          // '' = default green (#22c55e)
  matchHistoryLossColor: '',         // '' = default crimson-slate (#334155)
  matchHistoryOpacity: 92,           // 20..100 %
  matchHistoryRadius: -1,            // -1 = follow active VS design, else 0..24 px
  statsAutoSync: true,
  p1Stats: {
    playerId: '',
    userSlug: '',
    entrantId: '',
    linkedName: '',
    profileUrl: '',
    source: '',
    updatedAt: 0,
    palmares: [],
    matchHistory: []
  },
  p2Stats: {
    playerId: '',
    userSlug: '',
    entrantId: '',
    linkedName: '',
    profileUrl: '',
    source: '',
    updatedAt: 0,
    palmares: [],
    matchHistory: []
  },
  historyView: {
    design: '',                // '' = follow active vs.design (all 48 VS designs have unique recipes!), or explicit design id
    headerMode: 'scorebar',    // 'scorebar' (active Scorebar embedded on top) | 'minimal' (native VS Dossier header)
    styleMode: 'adaptive',     // 'adaptive' (uses full 48-design unique recipe) | legacy: 'minimal-editorial' | 'broadcast-split' | 'compact-ledger'
    layoutMode: 'stacked',     // 'stacked' | 'palmares-only' | 'history-only' | 'side-by-side' | 'top3-list'
    heroPeak: false,           // Highlight top career placement as oversized Hero Peak Result card
    showSummaryBar: false,     // Real-data summary & H2H strip (hides metrics without real data)
    mirrorLock: true,          // Mirror Lock J1 <-> J2 for symmetric layout/drag edits
    showPalmares: true,        // Show Career Results (Palmarés) block
    showMatchHistory: true,    // Show Current Tournament Match History block
    showSectionTitles: true,   // Show section header labels
    showEventLogos: true,      // Fixed-size event logo slot with neutral SVG fallback
    showEntrantCount: true,    // Show event entrant count when available
    showDates: true,           // Show event dates (e.g. MAY 2025)
    showGame: false,           // Show game title when available
    palmaresMode: 'best',      // 'best' (1st->2nd->3rd) | 'recent' (newest first)
    maxRows: 6,                // 0 = Auto (all rows), or 3..12
    autoScroll: true,          // Smooth GPU vertical auto-scroll when column overflows
    bgOpacity: 88,             // 0..100 % (0 = transparent over gameplay/stream in OBS)
    logoSize: 44,              // 32..60 px (overrideable in Pro Studio)
    textScale: 100,            // 80..130 %
    rowGap: 8,                 // 4..18 px
    overrides: {}              // Non-destructive Pro Studio overrides on top of active design recipe
  }
};

export const DEFAULT_STYLE = {
  // Typography
  fontName: 'theme',
  fontScore: 'theme',
  fontScale: 100,
  letterSpacing: 4,
  italic: 'theme',       // 'theme' | 'on' | 'off'
  scoreSlant: 'mirror',  // 'mirror' (\ / symmetric to blade) | 'upright' | 'italic'
  uppercase: true,
  // Layout & Shape overrides
  layoutOverride: 'theme',   // 'theme' | 'blade' | 'crown' | 'split' | 'arch'
  scorePosOverride: 'theme', // 'theme' | 'inner' | 'outer'
  shape: 'theme',            // 'theme' | 'blade-slant' | 'diagonal' | 'bevel' | 'hex' | 'skew' | 'flat' | 'rounded'
  flagStyle: 'theme',        // 'theme' | 'blade-twt' | 'fade-blend' | 'twt-code' | 'split-dual' | 'bezel' | 'classic'
  borderStyle: 'theme',      // 'theme' | 'thin' | 'bold' | 'neon' | 'none'
  centerStyle: 'theme',      // 'theme' | 'floating' | 'trapezoid' | 'hex' | 'pill' | 'flat' | 'chamfer' | 'ribbon'
  centerScale: 100,          // 50..260 % free center plate scale across ALL presets
  centerFontSize: 100,       // 60..220 % independent round & format text scale
  centerWidth: 0,            // 0 = theme auto, else 140..760 px
  centerHeight: 0,           // 0 = theme auto, else 20..110 px
  centerPadX: -1,            // -1 = theme auto, else 4..64 px
  centerOffsetX: 0,          // -500..500 px horizontal shift
  centerOffsetY: 0,          // -40..220 px vertical shift
  centerLayout: 'theme',     // 'theme' | 'row' | 'row-rev' | 'stack' | 'stack-rev'
  centerRadius: -1,          // -1 = theme auto, else 0..40 px
  centerBorderW: -1,         // -1 = theme auto, else 0..8 px
  centerOpacity: 100,        // 15..100 % center plate opacity
  centerGlow: 'theme',       // 'theme' | 'none' | 'subtle' | 'neon' | 'pulse'
  centerCustomColors: false, // Independent center-plate color override
  centerBgAlpha: 94,         // 0..100 % center plate background alpha
  centerTextColor: '#ffffff',
  centerBorderColor: '#ffd24d',
  centerFormatBg: '#ffd24d',
  centerFormatText: '#0b0d14',
  outerBlade: 'theme',       // 'theme' | 'on' | 'off'
  bladeSlant: 22,            // 0..38 px diagonal blade angle
  barHeight: 0,              // 0 = theme default, else 32..64 px
  flagScale: 100,            // 50..240 % universal flag size scale
  flagWidth: 62,             // 24..320 px integrated & compact flag width
  flagHeight: 0,             // 0 = Auto/Theme, else 16..100 px explicit height
  flagOffsetX: 0,            // -80..80 px mirrored horizontal offset
  flagOffsetY: 0,            // -40..40 px vertical offset
  flagRadius: -1,            // -1 = Auto/Theme, else 0..24 px corner radius
  flagSlant: -1,             // -1 = Follow Blade Slant, else 0..36 px independent slant
  flagGap: -1,               // -1 = Auto/Theme, else 0..20 px dual flag gap
  flagOpacity: 100,          // 25..100 % flag intensity
  // Flag Fade-In / Fade-Out Studio
  flagFadeMode: 'fade-out',  // 'fade-out' | 'both' | 'fade-in' | 'diagonal' | 'vignette'
  flagFadeCurve: 'smooth',   // 'smooth' | 'soft' | 'sharp' | 'linear'
  flagFadeIn: 0,             // 0..45 % outer edge fade-in distance
  flagFadeStart: 34,         // 10..85 % where solid plateau ends and fade-out begins
  flagFadeEnd: 98,           // 40..100 % where fade-out reaches 0% alpha
  flagFadeAngle: 0,          // -35..35 deg tilt angle on the fade gradient
  flagFit: 'fit',            // 'fit' (full flag, no crop) | 'contain' (exact 3:2) | 'cover' (zoom crop)
  flagZoom: 100,             // 50..200 % vector zoom inside flag frame
  flagShiftX: 0,             // -40..40 % horizontal shift inside flag frame
  flagShiftY: 0,             // -40..40 % vertical shift inside flag frame
  flagSaturation: 100,       // 30..160 % flag color vibrancy
  flagBrightness: 96,        // 50..135 % flag brightness match
  showIsoCode: 'theme',      // 'theme' | 'on' | 'off' (PHL/ESP/MAD tag)
  // Flag <-> Team / Sponsor Logo alternation (default OFF)
  flagSponsorAlternate: false,
  flagSponsorIntervalSec: 5, // 2..30 s per phase
  flagSponsorTransition: 'fade', // 'fade' | 'instant'
  flagSponsorFit: 'contain', // 'contain' | 'cover'
  flagSponsorZoom: 100,      // 50..240 % logo scale inside flag slot
  flagSponsorShiftX: 0,      // -60..60 % horizontal offset (auto-mirrored on P2)
  flagSponsorShiftY: 0,      // -60..60 % vertical alignment
  flagSponsorAngle: 0,       // -25..25 deg level/tilt angle (auto-mirrored on P2)
  flagSponsorPad: 4,         // 0..24 % internal padding (0% = flush edge-to-edge)
  // Colors, Surfaces & Gradients
  customColors: false,
  fillMode: 'gradient',      // 'gradient' | 'solid' | 'glass' | 'metallic' | 'theme'
  bgColor1: '#121520',
  bgColor2: '#07080d',
  bgAngle: 180,
  bgAlpha: 94,
  glassBlur: 14,             // px (4..28) for Glassmorphism surface
  glassBorder: 22,           // % (0..60) frosted hairline border brightness
  p1Color1: '#ff512f',
  p1Color2: '#dd2476',
  p2Color1: '#2563eb',
  p2Color2: '#7c3aed',
  centerColor1: '#1b1f2e',
  centerColor2: '#0c0e16',
  centerAccent: '#ffd24d',
  textColor: '#ffffff',
  sponsorColor: '#ffbe4f',
  // Visual FX
  glow: 'subtle',            // 'none' | 'subtle' | 'intense' | 'pulse'
  sheen: 'off',              // 'off' | 'slow' | 'fast'
  animBorder: 'off',         // 'off' | 'flow' | 'breathe'
  texture: 'none',           // 'none' | 'carbon' | 'scanlines' | 'hex' | 'stripes'
  textShadow: 'broadcast',   // 'broadcast' | 'hard' | 'neon' | 'none'
  // Transitions & OBS Scene Intro
  entryAnim: 'split-wings',  // 'slide-top' | 'split-wings' | 'cascade' | 't8-slash' | 'slam' | 'wipe' | 'glitch' | 'fade'
  scoreAnim: 'pop',          // 'pop' | 'flip' | 'roll' | 'shockwave' | 'none'
  animSpeed: 'normal',       // Legacy preset label ('fast' | 'normal' | 'cinematic')
  animDuration: 450,         // Exact entry/exit transition duration in ms (150..2500)
  scoreAnimDuration: 450,    // Exact +1 score pop/flip/roll/shockwave duration in ms (200..1500)
  sceneAutoIntro: true,      // Replay entry transition whenever OBS loads/activates the scene
  sceneDelay: 250,           // ms delay to sync after OBS Stinger/Fade transition (0..2000)
  introStagger: true,        // Center enters first, then P1/P2 wings unfold
  introFlash: true,          // Metallic sheen flash across plates on landing
  introOnSetChange: false,   // Also replay clean out->in transition when loading a new tournament set
  // Match Point Badge Customization
  mpStyle: 'side-peek',      // 'side-peek' | 'inside-ribbon' | 'under-wing' | 'outer-peek' | 'score-glow'
  mpColor: 'fire',           // 'fire' | 'theme' | 'gold' | 'crimson' | 'cyan'
  mpText: 'MATCH POINT',
  // Super Smash Bros. Ultimate Dedicated Layout & Branding Controls
  smashFlagPos: 'below',     // 'below' | 'inside-outer' | 'inside-score' | 'fade-bg'
  smashLogoMode: 'auto',     // 'auto' | 'smash-ball' | 'hidden'
  smashInfoPos: 'left'       // 'left' | 'center-top' | 'hidden'
};

export const DEFAULT_RESULTS = {
  visible: true,
  viewMode: 'normal',        // 'normal' | 'bracket' | 'matchup-1v1' | 'matchup-2x2'
  aspect: '16:9',            // '16:9' (1920x1080) | '4:5' (1080x1350) | '1:1' (1080x1080) | '9:16' (1080x1920)
  showTop12: false,          // Optional 9th-place 4-player strip
  qualifyBadge: '',          // Optional 1st-place pill (e.g. QUALIFIES FOR FINALS)
  // Phase 4: 1-Player / Winner Showcase settings
  winnerPlayerIdx: 0,        // 0..7 placement index spotlighted in winner-1p layout (0 = 1st Place Champion)
  winnerComposition: 'theme', // 'theme' | 'hero-split' | 'center-poster' | 'card-framed'
  winnerBadge: 'TOURNAMENT CHAMPION',
  winnerTagline: '',         // Optional subtitle / achievement line (e.g. '3-0 GRAND FINALS · UNDEFEATED')
  winnerCustomImage: '',     // Optional custom image override (/media/vs-art/...) for the spotlighted player
  design: 'res-evo-gold',
  layoutOverride: 'theme',   // 'theme' | 'winner-1p' | 'champ-left' | 'podium-top' | 'esports-grid' | 'tower-ladder' | 'top4-quad' | 'podium-3' | 'editorial-rows' | 'skew-neon' | 'crown-graffiti' | 'vertical-podium' | 'poster-rows' | 'comic-panels'
  cardStyle: 'theme',        // 'theme' | 'angled' | 'chamfer' | 'sharp' | 'glass' | 'comic' | 'minimal'
  game: 'tekken8',
  pack: 'vs_renders',
  // Event Header & Branding
  title: 'TOP 8 RESULTS',
  subtitle: 'TOURNAMENT FINALS',
  entrantsCount: '',
  footerText: '',
  logoUrl: '',               // '' = auto-inherit synced tournament / VS logo when showLogo is true
  logoSource: '',            // '' | 'auto' | 'manual' | 'none'
  logoTournamentSlug: '',
  logoScale: 100,            // 50..180 %
  showLogo: true,
  showCrown: true,
  showFlags: true,
  flagMode: 'both',          // 'both' | 'country' | 'region' | 'none'
  avatarMode: 'badge',       // 'badge' | 'fallback' | 'avatar-only' | 'char-only'
  showSponsor: true,
  showCharName: true,
  showHandles: true,
  showSeed: true,
  showEntrants: true,
  // Colors, Typography & Pattern Studio
  bgMode: 'theme',           // 'theme' | 'custom' | 'transparent'
  bgColor1: '#1d356b',
  bgColor2: '#060912',
  accentColor: '',
  goldColor: '',
  fontDisplay: 'theme',
  pattern: 'theme',          // 'theme' | 'symbols' | 'grid' | 'halftone' | 'diagonal' | 'hex' | 'chevrons' | 'rings' | 'stars' | 'none'
  patternSpeed: 38,
  patternDir: 'diag-dr',
  patternOpacity: -1,
  patternScale: 100,
  // Animations & Ambient FX
  entryAnim: 'theme',        // 'theme' | 'cascade-slam' | 'podium-rise' | 'diag-wipe' | 'zoom-punch' | 'slide-ladder' | 'curtain-rise' | 'pop-bounce' | 'cyber-glitch' | 'shatter-drop' | 'clean-fade'
  entrySpeed: 100,
  staggerMs: 85,
  ambientAnim: 'theme',      // 'theme' | 'none' | 'confetti-gold' | 'energy-sparks' | 'spotlight-sweep' | 'petals-drift' | 'shimmer-wave' | 'aurora-glow' | 'scanline-crt'
  cardIdleAnim: 'theme',     // 'theme' | 'none' | 'champ-glow' | 'float-wave' | 'sheen-loop'
  charZoom: 100,
  charOffsetX: 0,
  charOffsetY: 0,
  charFlip: false,
  // Granular Top 8 Element Layout & Framing Studio
  infoAlign: 'theme',          // 'theme' | 'left' | 'center' | 'right'
  infoVPos: 'theme',           // 'theme' | 'bottom' | 'middle' | 'top'
  infoOffsetX: 0,              // -300..+300 px
  infoOffsetY: 0,              // -200..+200 px
  nameScale: 100,              // 65..150 %
  metaScale: 100,              // 65..150 %
  infoScrim: 'theme',          // 'theme' | 'dark' | 'pill' | 'none'
  rankPos: 'theme',            // 'theme' | 'top-left' | 'top-right' | 'center-left' | 'bottom-right' | 'hidden'
  rankOffsetX: 0,              // -200..+200 px
  rankOffsetY: 0,              // -200..+200 px
  rankScale: 100,              // 65..150 %
  artFit: 'theme',             // 'theme' | 'contain' | 'cover'
  artFocusY: -1,               // -1 auto | 0..100 %
  artStripWidth: 0,            // 0 auto | 30..100 %
  artEdgeFade: 'theme',        // 'theme' | 'soft' | 'wide' | 'none'
  headerScale: 100,            // 70..135 %
  cardGap: -1,                 // -1 auto | 4..36 px
  cardBorderStyle: 'solid',    // 'solid' | 'double' | 'corners' | 'dashed' | 'gradient' | 'neon' | 'rails' | 'none'
  cardBorderWidth: 0,          // 0 auto | 1..6 px
  cardCutSize: 0,              // 0 auto | 8..44 px
  cardBorderColor: '',         // '' auto (rank/theme) | custom hex
  cardBorderFx: 'none',        // 'none' | 'soft-glow' | 'neon-pulse' | 'shimmer' | 'marching-trace' | 'champ-trace'
  // National/Custom Flag as Card Background (OFF by default to preserve current look!)
  cardFlagBg: false,           // false (default) | true
  cardFlagBgOpacity: 32,       // 5..100 %
  cardFlagBgStyle: 'cover',    // 'cover' | 'fade-top' | 'fade-bottom' | 'diagonal'
  // Multi-Character Team Compositions (1-char default preserved when pl.teamChars is empty!)
  teamLayout: 'auto',          // 'auto' (= adaptive mini-box) | 'mini-box' | 'mini-box-all' | 'row' | 'trio-hero' | 'grid' | 'stack'
  teamGap: 0,                  // -40..40 px
  teamBoxPos: 'top-right',     // 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left'
  teamBoxScale: 100,           // 65..150 % size of the adaptive character mini-box inside each card
  introNonce: 0,
  // Live Tournament Auto-Sync Link
  autoSyncTournament: true,
  linkedProvider: '',
  linkedTournament: '',
  tournamentStatus: '',      // '' | 'live' | 'completed' | 'upcoming'
  lastSyncAt: 0,
  placements: [
    { place: 1, name: 'PLAYER 1', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 2, name: 'PLAYER 2', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 3, name: 'PLAYER 3', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 4, name: 'PLAYER 4', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 5, name: 'PLAYER 5', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 5, name: 'PLAYER 6', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 7, name: 'PLAYER 7', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 7, name: 'PLAYER 8', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 9, name: 'PLAYER 9', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 9, name: 'PLAYER 10', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 9, name: 'PLAYER 11', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null },
    { place: 9, name: 'PLAYER 12', sponsor: '', flag: '', region: '', seed: '', character: '', secondaryChars: [], avatar: '', handle: '', charZoom: 100, charX: 0, charY: 0, charFlip: false, cardShape: 'global', flagBgMode: 'auto', flagBgCode: '', flagBgOpacity: -1, teamChars: [], teamLayout: 'auto', teamGap: null }
  ]
};

export const DEFAULT_TOP8 = {
  bracketTheme: 'bracket-cpt-pro',      // 'bracket-cpt-pro' | 'bracket-evo-broadcast' | 'bracket-dark-clean' | 'bracket-editorial-light'
  showGfReset: 'auto',                  // 'auto' | 'show' | 'hide'
  showBracketTicker: true,
  bracketTickerText: '#FGCOPEN · TOP 8 DOUBLE ELIMINATION FINALS',
  bracketShowIso: true,
  matchupTheme: 'matchup-editorial-light', // 'matchup-editorial-light' | 'matchup-obsidian-pro' | 'matchup-evo-blue'
  activeMatchSlot: 'wf',                // 'wsf1'..'lf' | 'gf' | 'gfr' | 'current'
  boardPreset: 'opening',               // 'opening' | 'quarters' | 'finals'
  sourceSlots: getDemoTop8Bracket().slots,
  manualOverrides: {}
};

export const DEFAULT_BRACKETS = {
  visible: true,
  mode: 'top8-de',                  // 'top8-de' | 'pools-groups' | 'pool-tree' | 'top16-table'
  design: 'bk-cpt-combo-breaker',
  game: '',                         // Synced game ID (e.g. 'tekken8', 'sf6', 'riotpl'); '' falls back to vs.game
  gameLabel: '',                    // Clean display/badge label (blank = auto from game)
  title: 'FGC OPEN CHAMPIONSHIP — TOP 8',
  subtitle: 'DOUBLE ELIMINATION FINALS',
  badgeText: '',
  logoUrl: '',
  logoSource: '',                   // '' | 'auto' | 'manual' | 'none'
  logoTournamentSlug: '',
  logoScale: 100,                   // 50..180 %
  showLogo: true,
  showFlags: true,
  showIso: true,
  showSeeds: true,
  showSponsor: true,
  showOrigin: true,
  poolView: 'overview',             // 'overview' (All Pools grid) | 'detail' (Focused Pool: RR Table+Matches OR DE Tree)
  showGfReset: 'auto',              // 'auto' | 'show' | 'hide'
  showTicker: true,
  tickerText: '#FGCOPEN · TOP 8 DOUBLE ELIMINATION FINALS',
  bgMode: 'theme',                  // 'theme' | 'custom' | 'transparent'
  bgColor1: '#1d3fd1',
  bgColor2: '#040714',
  customColors: false,
  frameColor: '#facc15',
  accentColor: '#facc15',
  accentColor2: '#38bdf8',
  textColor: '#ffffff',
  headBg: '#090b12',
  headText: '#facc15',
  cellBg: '#f1f5f9',
  cellText: '#0b0f19',
  isoBg: '#facc15',
  isoText: '#090b10',
  scoreBg: '#090b10',
  scoreText: '#ffffff',
  winAccent: '#16a34a',
  wireColor: '#ffffff',
  headerStyle: 'theme',             // 'theme' | 'cpt-banner' | 'evo-underline' | 'bar' | 'minimal'
  cellStyle: 'theme',               // 'theme' | 'sharp' | 'chamfer' | 'angled' | 'glass' | 'rounded'
  connectorStyle: 'theme',          // 'theme' | 'orthogonal' | 'rounded' | 'curved' | 'step-glow'
  wireWidth: 2.5,
  cellRadius: 6,
  fontDisplay: 'theme',
  fontBody: 'theme',
  fontScale: 100,
  pattern: 'theme',
  patternDir: 'diag-dr',
  patternSpeed: 35,
  patternOpacity: -1,
  patternScale: 100,
  entryAnim: 'theme',
  introNonce: 0,
  poolsPerPage: 4,
  poolsPage: 0,
  bracketCut: 8,                    // 8 | 16 | 32 | 64 (Dynamic Full Top N capped at 64!)
  bracketFullCount: 0,              // Real entrant cap (9..64) when bracketCut === 64 (e.g. Top 24, Top 48, Top 64)
  bracketPhaseId: '',
  bracketPhaseName: '',
  bracketSide: 'both',              // 'both' | 'winners' | 'losers'
  bracketZoom: 100,
  bracketScrollX: 0,
  bracketScrollY: 0,
  bracketTree: getDemoBracket().bracketTree,
  availablePhases: getDemoBracket().phases,
  poolsPhaseId: '',
  poolTreePoolId: 'pool-a1',
  poolTreeTitle: 'POOL A1 — WAVE A · DOUBLE ELIM (8P)',
  poolTreeData: getDemoPools().poolTreeData,
  activePoolName: 'POOL A1 — DOUBLE ELIMINATION',
  pools: getDemoPools().pools,
  poolTreeSlots: getDemoPoolTree(),
  standingsCut: 16,                 // 8 | 16 | 32 | 64
  standingsPage: 0,
  standingsLayout: 'pages',         // 'pages' | 'scroll'
  top16Rows: getDemoStandingsRows(null, 64),
  dataOrigin: 'demo',               // 'demo' | 'startgg' | 'challonge' | 'manual'
  lifecycleState: 'finals_live',    // 'upcoming' | 'pools_live' | 'finals_live' | 'completed' | ''
  standingsStatus: 'provisional',   // 'provisional' | 'final'
  bracketNotice: '',
  entrants: getDemoEntrantsRoster(null, 64).entrants,
  rosterColumns: 'auto',            // 'auto' | 2 | 3 | 4 | 5 | 6
  rosterSort: 'seed',               // 'seed' | 'name' | 'pool' | 'placement'
  rosterFilterPool: '',
  rosterFilterStatus: 'all',        // 'all' | 'active' | 'winners' | 'losers' | 'eliminated' | 'pending'
  rosterSearch: '',
  rosterScrollMode: 'auto',         // 'auto' | 'scroll' | 'static'
  rosterScrollSpeed: 42,            // px/sec (15..120)
  rosterScrollPauseStart: 3.0,      // seconds at top
  rosterScrollPauseEnd: 3.5,        // seconds at bottom
  rosterScrollPaused: false,
  rosterShowPool: true,
  rosterShowStatus: true,
  rosterShowSeed: true,
  rosterShowPlacement: false,
  rosterCompact: false
};

export const DEFAULT_BRACKETS_CAROUSEL = {
  enabled: false,
  paused: false,
  transition: 'fade',      // 'fade' | 'none'
  transitionMs: 380,       // 150..800 ms
  slides: [
    {
      id: 'slide-entrants',
      enabled: true,
      view: 'entrants',
      durationSec: 15,
      waitForScroll: true
    },
    {
      id: 'slide-pools',
      enabled: true,
      view: 'pools',
      durationSec: 15,
      poolsMode: 'all',    // 'current' | 'all' | 'selected'
      poolDurationSec: 12,
      selectedPools: []
    },
    {
      id: 'slide-standings',
      enabled: true,
      view: 'standings',
      durationSec: 15,
      waitForScroll: true
    },
    {
      id: 'slide-bracket',
      enabled: true,
      view: 'bracket',
      durationSec: 18
    }
  ]
};

const VALID_CAROUSEL_VIEWS = new Set(['entrants', 'pools', 'standings', 'bracket']);
const VALID_CAROUSEL_POOLS_MODES = new Set(['current', 'all', 'selected']);

function clampNum(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function normalizeBracketsCarouselSlide(raw, idx = 0) {
  const s = (raw && typeof raw === 'object') ? raw : {};
  const view = VALID_CAROUSEL_VIEWS.has(String(s.view || '').toLowerCase())
    ? String(s.view).toLowerCase()
    : 'bracket';
  const idRaw = String(s.id || '').trim();
  const base = {
    id: idRaw || `slide-${idx + 1}`,
    enabled: s.enabled !== false,
    view,
    durationSec: clampNum(s.durationSec, 4, 120, 15)
  };
  if (view === 'entrants' || view === 'standings') {
    base.waitForScroll = s.waitForScroll !== false;
  } else if (view === 'pools') {
    const pm = String(s.poolsMode || 'current').toLowerCase();
    base.poolsMode = VALID_CAROUSEL_POOLS_MODES.has(pm) ? pm : 'current';
    base.poolDurationSec = clampNum(s.poolDurationSec ?? s.durationSec, 4, 120, 12);
    base.selectedPools = Array.isArray(s.selectedPools)
      ? [...new Set(s.selectedPools.map(x => String(x || '').trim()).filter(Boolean))].slice(0, 64)
      : [];
  }
  return base;
}

export function normalizeBracketsCarousel(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return structuredClone(DEFAULT_BRACKETS_CAROUSEL);
  }
  const transition = String(raw.transition || 'fade').toLowerCase() === 'none' ? 'none' : 'fade';
  const transitionMs = clampNum(raw.transitionMs, 150, 800, 380);
  const slides = Array.isArray(raw.slides)
    ? raw.slides.slice(0, 24).map((s, i) => normalizeBracketsCarouselSlide(s, i))
    : structuredClone(DEFAULT_BRACKETS_CAROUSEL.slides);
  return {
    enabled: Boolean(raw.enabled),
    paused: Boolean(raw.paused),
    transition,
    transitionMs,
    slides
  };
}

export const DEFAULT_VS_CAROUSEL = {
  enabled: false,
  paused: false,
  transition: 'fade',      // 'fade' | 'none'
  transitionMs: 380,       // 150..800 ms
  slides: [
    {
      id: 'vs-slide-1v1',
      enabled: true,
      view: '1v1',
      durationSec: 15
    },
    {
      id: 'vs-slide-history',
      enabled: true,
      view: 'history',
      durationSec: 18,
      waitForScroll: true,
      skipIfEmpty: false
    }
  ]
};

const VALID_VS_CAROUSEL_VIEWS = new Set([
  '1v1',
  'history',
  'matchup-2x2',
  'team-battle-overview',
  'team-battle-match'
]);

export function normalizeVsCarouselSlide(raw, idx = 0) {
  const s = (raw && typeof raw === 'object') ? raw : {};
  const view = VALID_VS_CAROUSEL_VIEWS.has(String(s.view || '').toLowerCase())
    ? String(s.view).toLowerCase()
    : '1v1';
  const idRaw = String(s.id || '').trim();
  const base = {
    id: idRaw || `vs-slide-${idx + 1}`,
    enabled: s.enabled !== false,
    view,
    durationSec: clampNum(s.durationSec, 4, 120, 15)
  };
  if (view === 'history') {
    base.waitForScroll = s.waitForScroll !== false;
    base.skipIfEmpty = Boolean(s.skipIfEmpty);
  }
  return base;
}

export function normalizeVsCarousel(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return structuredClone(DEFAULT_VS_CAROUSEL);
  }
  const transition = String(raw.transition || 'fade').toLowerCase() === 'none' ? 'none' : 'fade';
  const transitionMs = clampNum(raw.transitionMs, 150, 800, 380);
  const slides = Array.isArray(raw.slides)
    ? raw.slides.slice(0, 24).map((s, i) => normalizeVsCarouselSlide(s, i))
    : structuredClone(DEFAULT_VS_CAROUSEL.slides);
  return {
    enabled: Boolean(raw.enabled),
    paused: Boolean(raw.paused),
    transition,
    transitionMs,
    slides
  };
}

export const DEFAULT_DOCK_CONFIG = {
  preset: 'simple',       // 'simple' | 'operator' | 'full-dock' | 'custom'
  showScores: true,       // Big +1 / -1 & Reset 0-0
  showSwap: true,         // Swap P1 ⇄ P2
  showEditNames: true,    // Editable names & sponsor tags (false = read-only lock)
  showHandles: false,     // Editable / visible @handle per player
  showFlags: false,       // Quick country + region + meme flag picker
  showRound: false,       // Round + Format quick selector
  showObsActions: false,  // Show/Hide Overlay + Replay OBS Intro
  showQueue: false,       // Tournament Queue (Next Set + Sync + Report)
  showScenes: false,      // Quick Show/Hide toggles for VS / Brackets / Top 8
  showCarousel: false,    // Quick Brackets Presentation / Carousel controls
  safeReset: true         // 2-click safety arming on Reset 0-0 when score > 0
};

export const DEFAULT_STATE = {
  version: 1,
  updatedAt: Date.now(),
  visible: true,
  introNonce: 0,
  scorebarMode: 'normal', // 'normal' | 'team-battle'
  theme: 't8-native-hud',
  round: 'ROUND 1',
  format: 'FT3',
  tournament: '',
  showFormat: true,
  showFlags: true,
  flagMode: 'both', // 'both' | 'country' | 'region' | 'none'
  showCharacters: false,
  showMatchPoint: true,
  showCommentators: false,
  showSeed: false,
  showPronouns: true,
  showHandle: true,
  showStockIcon: true,
  showVariant: true,
  showStage: false,
  showMetaStrip: false,
  showBottomBar: false,
  seedMode: 'initial',         // 'initial' (event-wide seed) | 'phase' (current phase seed)
  stageName: '',
  p1: {
    name: 'PLAYER 1',
    sponsor: '',
    score: 0,
    flag: '',
    region: '',
    bracket: '', // '', 'W', 'L'
    character: '',
    secondaryChar: '',
    avatar: '',
    seed: '',
    pronouns: '',
    handle: '',
    variant: '',
    partnerName: '',
    partnerSponsor: '',
    partnerChar: '',
    partnerPronouns: '',
    partnerFlag: '',
    partnerRegion: ''
  },
  p2: {
    name: 'PLAYER 2',
    sponsor: '',
    score: 0,
    flag: '',
    region: '',
    bracket: '',
    character: '',
    secondaryChar: '',
    avatar: '',
    seed: '',
    pronouns: '',
    handle: '',
    variant: '',
    partnerName: '',
    partnerSponsor: '',
    partnerChar: '',
    partnerPronouns: '',
    partnerFlag: '',
    partnerRegion: ''
  },
  commentators: {
    c1Name: 'CASTER 1',
    c1Handle: '@caster1',
    c1Role: '',
    c2Name: 'CASTER 2',
    c2Handle: '@caster2',
    c2Role: '',
    c3Name: '',
    c3Handle: '',
    c3Role: '',
    style: 'auto',
    layout: 'single-bar',
    position: 'bottom-center',
    antiOverlap: 'auto-stack',
    iconStyle: 'mic',
    sepStyle: 'line',
    showLogo: false,
    scale: 100,
    offsetX: 0,
    offsetY: 0,
    opacity: 100,
    width: 0,
    customColors: false,
    bgColor1: '#10141f',
    bgColor2: '#07090f',
    accentColor: '#ffd24d',
    textColor: '#ffffff',
    handleColor: '#ffd24d',
    anim: 'slide-up'
  },
  eventBar: {
    style: 'auto',
    position: 'bottom-center',
    title: '',
    subtitle: '',
    showSubtitle: true,
    tickerText: '',
    showLogo: true,
    logoPos: 'top-badge',
    logoScale: 100,
    logoUrl: '',
    logoSource: '',
    logoTournamentSlug: '',
    syncLogo: true,
    scale: 100,
    offsetX: 0,
    offsetY: 0,
    opacity: 100,
    width: 0,
    customColors: false,
    bgColor1: '#10141f',
    bgColor2: '#07090f',
    accentColor: '#ffd24d',
    textColor: '#ffffff',
    subColor: '#cbd5e1',
    borderWidth: 2,
    anim: 'slide-up'
  },
  tweaks: {
    offsetY: 0,
    scale: 100,
    wingSpread: 0,
    centerGap: 0,
    barHeightDelta: 0,
    barScaleContent: false,
    linkCenterHeight: false,
    wingOffsetY: 0,
    opacity: 100,
    customColors: false,
    p1Color: '#ff6a1a',
    p2Color: '#7b5cff',
    centerColor: '#ffd24d',
    customPieceColorsJson: ''
  },
  layoutPos: {
    p1WingX: 0, p1WingY: 0,
    p2WingX: 0, p2WingY: 0,
    centerX: 0, centerY: 0,
    p1MpX: 0, p1MpY: 0,
    p2MpX: 0, p2MpY: 0,
    p1MetaX: 0, p1MetaY: 0,
    p2MetaX: 0, p2MetaY: 0,
    smInfoX: 0, smInfoY: 0,
    smP1X: 0, smP1Y: 0,
    smP2X: 0, smP2Y: 0,
    smLogoX: 0, smLogoY: 0,
    smP1SubX: 0, smP1SubY: 0,
    smP2SubX: 0, smP2SubY: 0,
    centerW: 0,
    smInfoW: 0,
    smLogoSize: 0,
    mpScale: 100,
    metaW: 0,
    smSubScale: 100
  },
  style: structuredClone(DEFAULT_STYLE),
  vs: structuredClone(DEFAULT_VS),
  results: structuredClone(DEFAULT_RESULTS),
  top8: structuredClone(DEFAULT_TOP8),
  brackets: structuredClone(DEFAULT_BRACKETS),
  bracketsCarousel: structuredClone(DEFAULT_BRACKETS_CAROUSEL),
  vsCarousel: structuredClone(DEFAULT_VS_CAROUSEL),
  audio: structuredClone(DEFAULT_AUDIO_STATE),
  dockConfig: structuredClone(DEFAULT_DOCK_CONFIG),
  teamBattleLive: {
    scorebarPublishedAt: 0,
    vsPublishedAt: 0,
    scorebar: null,
    vs: null
  },
  activeMatch: null,
  lastEvent: {
    type: 'init',
    side: null,
    ts: Date.now()
  }
};

const DEFAULT_PLAYERS = [];

export const STATE_SCHEMA_VERSION = 2;
export const MAX_SSE_CLIENTS = 64;
const BROWSER_HTTP1_LIMIT = 6;
const SERVER_STARTED_AT = Date.now();

function readJsonSafe(filePath, fallback) {
  const expectArray = Array.isArray(fallback);
  const matchesType = (val) => expectArray
    ? Array.isArray(val)
    : (val !== null && typeof val === 'object' && !Array.isArray(val));
  const tryParse = (p) => {
    if (!fs.existsSync(p)) return { exists: false, ok: false };
    const raw = fs.readFileSync(p, 'utf8');
    if (!raw || !raw.trim()) return { exists: true, ok: false, reason: 'empty file' };
    const data = JSON.parse(raw);
    if (!matchesType(data)) return { exists: true, ok: false, reason: `unexpected JSON type (${expectArray ? 'expected array' : 'expected object'})` };
    return { exists: true, ok: true, data };
  };
  let primaryFailed = false;
  let failReason = '';
  try {
    const primary = tryParse(filePath);
    if (primary.ok) return primary.data;
    if (primary.exists) {
      primaryFailed = true;
      failReason = primary.reason || 'invalid content';
    }
  } catch (err) {
    primaryFailed = true;
    failReason = err.message;
  }
  if (primaryFailed) {
    console.warn(`[WARN] Failed reading ${filePath} (${failReason}) — checking .bak recovery...`);
    try {
      const backup = tryParse(`${filePath}.bak`);
      if (backup.ok) {
        console.warn(`[RECOVERY] Restored ${path.basename(filePath)} cleanly from ${path.basename(filePath)}.bak`);
        try { writeJsonAtomic(filePath, backup.data, { keepBackup: false }); } catch { }
        return backup.data;
      }
    } catch (bakErr) {
      console.warn(`[WARN] Backup recovery failed for ${filePath}.bak:`, bakErr.message);
    }
  }
  return structuredClone(fallback);
}

function writeJsonAtomic(filePath, data, { keepBackup = false, mode } = {}) {
  writeJsonAtomicSafe(filePath, data, { keepBackup, mode });
}

/**
 * Non-destructive, idempotent state schema migrator (v1 -> v2).
 * Upgrades legacy or partial state.json files cleanly without ever losing player data,
 * scores, themes, custom colors, framing, brackets, or audio settings.
 */
export function migrateState(raw) {
  const src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  const next = {
    ...structuredClone(DEFAULT_STATE),
    ...src,
    version: STATE_SCHEMA_VERSION
  };
  const clampNum = (v, min, max, def) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : def;
  };
  next.p1 = { ...DEFAULT_STATE.p1, ...(src.p1 && typeof src.p1 === 'object' ? src.p1 : {}) };
  next.p2 = { ...DEFAULT_STATE.p2, ...(src.p2 && typeof src.p2 === 'object' ? src.p2 : {}) };
  next.commentators = { ...DEFAULT_STATE.commentators, ...(src.commentators && typeof src.commentators === 'object' ? src.commentators : {}) };
  next.eventBar = { ...DEFAULT_STATE.eventBar, ...(src.eventBar && typeof src.eventBar === 'object' ? src.eventBar : {}) };
  next.tweaks = { ...DEFAULT_STATE.tweaks, ...(src.tweaks && typeof src.tweaks === 'object' ? src.tweaks : {}) };
  next.tweaks.centerGap = clampNum(next.tweaks.centerGap, -160, 160, 0);
  next.tweaks.barHeightDelta = clampNum(next.tweaks.barHeightDelta, -20, 48, 0);
  next.tweaks.barScaleContent = Boolean(next.tweaks.barScaleContent);
  next.tweaks.linkCenterHeight = Boolean(next.tweaks.linkCenterHeight);
  next.tweaks.wingOffsetY = clampNum(next.tweaks.wingOffsetY, -40, 60, 0);
  next.layoutPos = { ...DEFAULT_STATE.layoutPos, ...(src.layoutPos && typeof src.layoutPos === 'object' ? src.layoutPos : {}) };
  next.style = { ...DEFAULT_STYLE, ...(src.style && typeof src.style === 'object' ? src.style : {}) };
  next.style.flagSponsorAlternate = Boolean(next.style.flagSponsorAlternate);
  const rawFsInt = Number(next.style.flagSponsorIntervalSec);
  next.style.flagSponsorIntervalSec = Number.isFinite(rawFsInt) ? Math.max(2, Math.min(30, Math.round(rawFsInt))) : 5;
  next.style.flagSponsorTransition = String(next.style.flagSponsorTransition || 'fade').toLowerCase() === 'instant' ? 'instant' : 'fade';
  next.style.flagSponsorFit = String(next.style.flagSponsorFit || 'contain').toLowerCase() === 'cover' ? 'cover' : 'contain';
  next.style.flagSponsorZoom = clampNum(next.style.flagSponsorZoom, 50, 240, 100);
  next.style.flagSponsorShiftX = clampNum(next.style.flagSponsorShiftX, -60, 60, 0);
  next.style.flagSponsorShiftY = clampNum(next.style.flagSponsorShiftY, -60, 60, 0);
  next.style.flagSponsorAngle = clampNum(next.style.flagSponsorAngle, -25, 25, 0);
  next.style.flagSponsorPad = clampNum(next.style.flagSponsorPad, 0, 24, 4);
  next.audio = normalizeAudioState(src.audio);
  const srcVs = (src.vs && typeof src.vs === 'object') ? src.vs : {};
  const validVsModes = ['1v1', 'matchup-2x2', 'team-battle', 'history'];
  next.scorebarMode = src.scorebarMode === 'team-battle' ? 'team-battle' : 'normal';
  next.teamBattleLive = {
    scorebarPublishedAt: Number(src.teamBattleLive?.scorebarPublishedAt || 0) || 0,
    vsPublishedAt: Number(src.teamBattleLive?.vsPublishedAt || 0) || 0,
    scorebar: (src.teamBattleLive?.scorebar && typeof src.teamBattleLive.scorebar === 'object') ? src.teamBattleLive.scorebar : null,
    vs: (src.teamBattleLive?.vs && typeof src.teamBattleLive.vs === 'object') ? src.teamBattleLive.vs : null
  };
  const normalizeSideStats = (raw) => {
    const base = structuredClone(DEFAULT_VS.p1Stats);
    if (!raw || typeof raw !== 'object') return base;
    return {
      ...base,
      ...raw,
      palmares: Array.isArray(raw.palmares) ? raw.palmares : [],
      matchHistory: Array.isArray(raw.matchHistory) ? raw.matchHistory : []
    };
  };
  const needsV31Defaults = !srcVs._v31StatsDefaults;
  next.vs = {
    ...structuredClone(DEFAULT_VS),
    ...srcVs,
    _v31StatsDefaults: true,
    ...(needsV31Defaults && (!srcVs.logoPos || srcVs.logoPos === 'bottom-left') ? { logoPos: 'bottom-center' } : {}),
    ...(needsV31Defaults && !srcVs.palmaresStyleMode ? {
      palmaresLayout: 'side-panel',
      matchHistoryLayout: 'above-plate',
      palmaresStyleMode: 'theme',
      matchHistoryStyle: 'theme',
      palmaresShowLogo: true
    } : {}),
    viewMode: validVsModes.includes(srcVs.viewMode) ? srcVs.viewMode : '1v1',
    autoSyncPackToDesign: srcVs.autoSyncPackToDesign !== false,
    packPinnedManually: Boolean(srcVs.packPinnedManually),
    preferredPackByGame: (srcVs.preferredPackByGame && typeof srcVs.preferredPackByGame === 'object' && !Array.isArray(srcVs.preferredPackByGame))
      ? structuredClone(srcVs.preferredPackByGame)
      : {},
    matchupArtPos: (srcVs.matchupArtPos && typeof srcVs.matchupArtPos === 'object' && !Array.isArray(srcVs.matchupArtPos)) ? srcVs.matchupArtPos : {},
    p1Stats: normalizeSideStats(srcVs.p1Stats),
    p2Stats: normalizeSideStats(srcVs.p2Stats),
    historyView: {
      ...structuredClone(DEFAULT_VS.historyView),
      ...(srcVs.historyView && typeof srcVs.historyView === 'object' ? srcVs.historyView : {}),
      overrides: (srcVs.historyView?.overrides && typeof srcVs.historyView.overrides === 'object' && !Array.isArray(srcVs.historyView.overrides))
        ? structuredClone(srcVs.historyView.overrides)
        : {}
    },
    customMatch: {
      ...structuredClone(DEFAULT_VS.customMatch),
      ...(srcVs.customMatch && typeof srcVs.customMatch === 'object' ? srcVs.customMatch : {}),
      p1: { ...DEFAULT_VS.customMatch.p1, ...(srcVs.customMatch?.p1 && typeof srcVs.customMatch.p1 === 'object' ? srcVs.customMatch.p1 : {}) },
      p2: { ...DEFAULT_VS.customMatch.p2, ...(srcVs.customMatch?.p2 && typeof srcVs.customMatch.p2 === 'object' ? srcVs.customMatch.p2 : {}) }
    }
  };
  const srcRes = (src.results && typeof src.results === 'object') ? src.results : {};
  const savedPls = Array.isArray(srcRes.placements) ? srcRes.placements : [];
  next.results = {
    ...structuredClone(DEFAULT_RESULTS),
    ...srcRes,
    placements: Array.from({ length: 12 }, (_, i) => {
      const item = (savedPls[i] && typeof savedPls[i] === 'object') ? savedPls[i] : {};
      return {
        ...DEFAULT_RESULTS.placements[i],
        ...item,
        secondaryChars: Array.isArray(item.secondaryChars) ? item.secondaryChars.filter(Boolean) : [],
        cardShape: item.cardShape || 'global'
      };
    })
  };
  const srcTop8 = (src.top8 && typeof src.top8 === 'object') ? src.top8 : {};
  next.top8 = {
    ...structuredClone(DEFAULT_TOP8),
    ...srcTop8,
    sourceSlots: { ...structuredClone(DEFAULT_TOP8.sourceSlots), ...(srcTop8.sourceSlots && typeof srcTop8.sourceSlots === 'object' ? srcTop8.sourceSlots : {}) },
    manualOverrides: (srcTop8.manualOverrides && typeof srcTop8.manualOverrides === 'object' && !Array.isArray(srcTop8.manualOverrides)) ? srcTop8.manualOverrides : {}
  };
  const srcBk = (src.brackets && typeof src.brackets === 'object') ? src.brackets : {};
  const keepEmptyPools = srcBk.dataOrigin === 'local' || srcBk.dataOrigin === 'startgg' || srcBk.dataOrigin === 'challonge' || srcBk.dataOrigin === 'parrygg';
  next.brackets = {
    ...structuredClone(DEFAULT_BRACKETS),
    ...srcBk,
    bracketCut: normalizeBracketCut(srcBk.bracketCut ?? DEFAULT_BRACKETS.bracketCut),
    pools: Array.isArray(srcBk.pools) ? (srcBk.pools.length || keepEmptyPools ? srcBk.pools : structuredClone(DEFAULT_BRACKETS.pools)) : structuredClone(DEFAULT_BRACKETS.pools),
    poolTreeSlots: (srcBk.poolTreeSlots && typeof srcBk.poolTreeSlots === 'object') ? srcBk.poolTreeSlots : structuredClone(DEFAULT_BRACKETS.poolTreeSlots),
    poolTreeData: srcBk.poolTreeData !== undefined ? srcBk.poolTreeData : structuredClone(DEFAULT_BRACKETS.poolTreeData),
    bracketTree: srcBk.bracketTree !== undefined ? srcBk.bracketTree : structuredClone(DEFAULT_BRACKETS.bracketTree),
    availablePhases: Array.isArray(srcBk.availablePhases) ? srcBk.availablePhases : structuredClone(DEFAULT_BRACKETS.availablePhases),
    top16Rows: Array.isArray(srcBk.top16Rows) ? (srcBk.top16Rows.length || keepEmptyPools ? srcBk.top16Rows : structuredClone(DEFAULT_BRACKETS.top16Rows)) : structuredClone(DEFAULT_BRACKETS.top16Rows),
    entrants: Array.isArray(srcBk.entrants) ? srcBk.entrants : structuredClone(DEFAULT_BRACKETS.entrants)
  };
  next.bracketsCarousel = normalizeBracketsCarousel(src.bracketsCarousel);
  next.vsCarousel = normalizeVsCarousel(src.vsCarousel);
  next.dockConfig = {
    ...structuredClone(DEFAULT_DOCK_CONFIG),
    ...(src.dockConfig && typeof src.dockConfig === 'object' ? src.dockConfig : {})
  };
  if (!next.lastEvent || typeof next.lastEvent !== 'object') {
    next.lastEvent = { type: 'init', side: null, ts: Date.now() };
  }
  return next;
}

const HAD_EXISTING_USER_DATA_AT_BOOT =
  fs.existsSync(STATE_FILE) ||
  fs.existsSync(PLAYERS_FILE) ||
  fs.existsSync(PRESETS_FILE) ||
  fs.existsSync(HISTORY_FILE) ||
  fs.existsSync(TOURNAMENT_SYNC_FILE);

let uiPrefs = {
  welcomeSupportSeenVersion: '',
  welcomeSupportSeenAt: 0,
  ...readJsonSafe(UI_PREFS_FILE, {})
};
if (typeof uiPrefs.welcomeSupportSeenVersion !== 'string') {
  uiPrefs.welcomeSupportSeenVersion = '';
}

const rawBootState = readJsonSafe(STATE_FILE, DEFAULT_STATE);
const needsSchemaUpgrade = fs.existsSync(STATE_FILE) && Number(rawBootState?.version || 0) < STATE_SCHEMA_VERSION;
let currentState = migrateState(rawBootState);
if (currentState.scorebarMode === 'team-battle' || currentState.teamBattleLive?.vs || currentState.teamBattleLive?.scorebar) {
  const bootSnap = tbMgr.buildLiveOverlaySnapshot();
  currentState.teamBattleLive = {
    ...(currentState.teamBattleLive || {}),
    scorebar: bootSnap,
    vs: bootSnap
  };
}
if (needsSchemaUpgrade) {
  try { writeJsonAtomic(STATE_FILE, currentState, { keepBackup: true }); } catch { }
}

let playersDb = readJsonSafe(PLAYERS_FILE, DEFAULT_PLAYERS);
let presetsDb = readJsonSafe(PRESETS_FILE, []);
let integrationsCfg = {
  provider: 'startgg',
  startggToken: '',
  startggUrl: '',
  challongeKey: '',
  challongeUrl: '',
  parryggKey: '',
  parryggUrl: '',
  persistTokens: false,
  autoSync: true,
  ...readJsonSafe(INTEGRATIONS_FILE, {})
};
// Keep active API tokens in RAM by default; only persist to local gitignored data/integrations.json if user opts in
const sessionTokens = {
  startgg: integrationsCfg.startggToken || '',
  challonge: integrationsCfg.challongeKey || '',
  parrygg: integrationsCfg.parryggKey || ''
};
function getAuthToken(provider, bodyToken) {
  if (bodyToken && bodyToken !== '__KEEP__') return String(bodyToken).trim();
  if (provider === 'startgg') return sessionTokens.startgg || integrationsCfg.startggToken || '';
  if (provider === 'challonge') return sessionTokens.challonge || integrationsCfg.challongeKey || '';
  if (provider === 'parrygg') return sessionTokens.parrygg || integrationsCfg.parryggKey || '';
  return '';
}
function saveIntegrationsSafe() {
  const onDisk = {
    provider: integrationsCfg.provider || 'startgg',
    startggUrl: integrationsCfg.startggUrl || '',
    challongeUrl: integrationsCfg.challongeUrl || '',
    parryggUrl: integrationsCfg.parryggUrl || '',
    persistTokens: Boolean(integrationsCfg.persistTokens),
    autoSync: integrationsCfg.autoSync !== false,
    startggToken: integrationsCfg.persistTokens ? (sessionTokens.startgg || '') : '',
    challongeKey: integrationsCfg.persistTokens ? (sessionTokens.challonge || '') : '',
    parryggKey: integrationsCfg.persistTokens ? (sessionTokens.parrygg || '') : ''
  };
  integrationsCfg = onDisk;
  writeJsonAtomic(INTEGRATIONS_FILE, onDisk);
}
let historyDb = readJsonSafe(HISTORY_FILE, []);
let fontsDb = readJsonSafe(FONTS_FILE, []).filter(f => {
  if (!f || !f.id) return false;
  if (f.kind === 'file') return Boolean(f.file && fs.existsSync(path.join(FONTS_DIR, path.basename(f.file))));
  return f.kind === 'system' && Boolean(f.family);
});
// Strictly isolated tournament snapshots per provider so Start.gg, Challonge, Parry.gg & Demo NEVER overwrite each other!
const tournamentSnapshots = { startgg: null, challonge: null, parrygg: null, demo: null };
let activeTournamentProvider = null;

// Layer 1: Persistent Centralized Start.gg Synchronized Data Store (Strictly separate from data/state.json!)
const DEFAULT_TOURNAMENT_SYNC_STORE = {
  version: 1,
  syncMeta: {
    status: 'idle',        // 'idle' | 'syncing' | 'ok' | 'error'
    syncing: false,
    provider: 'startgg',
    tournamentId: '',
    tournamentName: '',
    tournamentSlug: '',
    eventId: '',
    eventName: '',
    lastAttemptAt: null,
    lastSyncAt: null,
    error: '',
    warnings: []
  },
  data: null
};

function normalizeTournamentSyncStore(raw) {
  const src = (raw && typeof raw === 'object') ? raw : {};
  const m = (src.syncMeta && typeof src.syncMeta === 'object') ? src.syncMeta : {};
  const data = (src.data && typeof src.data === 'object') ? src.data : null;
  if (data && (data.provider === 'startgg' || data.provider === 'challonge' || data.provider === 'parrygg')) {
    if (data.provider === 'challonge') {
      repairCachedChallongeStandings(data);
    }
    reconcilePoolsAndBracketProvenance(data);
  }
  let status = ['idle', 'ok', 'error'].includes(m.status) ? m.status : (data ? 'ok' : 'idle');
  return {
    version: 1,
    syncMeta: {
      status,
      syncing: false, // Never boot stuck in transient syncing state
      provider: String(m.provider || data?.provider || 'startgg'),
      tournamentId: String(m.tournamentId || data?.tournament?.id || ''),
      tournamentName: String(m.tournamentName || data?.tournament?.name || ''),
      tournamentSlug: String(m.tournamentSlug || data?.tournament?.slug || ''),
      eventId: String(m.eventId || data?.selectedEventId || ''),
      eventName: String(m.eventName || data?.selectedEventName || ''),
      entrantsCount: Number(m.entrantsCount || data?.entrantsCount || data?.entrants?.length || 0),
      lifecycleState: String(m.lifecycleState || data?.lifecycle?.state || ''),
      lifecycleLabel: String(m.lifecycleLabel || data?.lifecycle?.label || ''),
      standingsStatus: String(m.standingsStatus || data?.lifecycle?.standingsStatus || data?.standings?.standingsStatus || ''),
      excludedSidePhases: Array.isArray(m.excludedSidePhases) ? m.excludedSidePhases : (Array.isArray(data?.lifecycle?.excludedSidePhases) ? data.lifecycle.excludedSidePhases : []),
      capabilities: m.capabilities || data?.capabilities || null,
      lastAttemptAt: m.lastAttemptAt ? Number(m.lastAttemptAt) : null,
      lastSyncAt: m.lastSyncAt ? Number(m.lastSyncAt) : (data?.syncedAt ? Number(data.syncedAt) : null),
      error: status === 'error' ? String(m.error || '') : '',
      warnings: Array.isArray(m.warnings) ? m.warnings : []
    },
    data
  };
}

let tournamentSyncStore = normalizeTournamentSyncStore(readJsonSafe(TOURNAMENT_SYNC_FILE, DEFAULT_TOURNAMENT_SYNC_STORE));
if (tournamentSyncStore.data && (tournamentSyncStore.data.provider === 'startgg' || tournamentSyncStore.data.provider === 'challonge' || tournamentSyncStore.data.provider === 'parrygg')) {
  tournamentSnapshots[tournamentSyncStore.data.provider] = tournamentSyncStore.data;
}
let activeStartggSyncPromise = null;
let activeStartggSyncKey = '';
let startggRateLimitUntil = 0;
let startggRateLimitBackoffMs = 30000;
let syncGeneration = 0;

// Persistent Start.gg Player Competitive Cache (Career Palmarés 30m TTL + Event Sets 90s TTL)
const CAREER_CACHE_TTL_MS = 30 * 60 * 1000;
const EVENT_SETS_CACHE_TTL_MS = 90 * 1000;
let startggPlayerCache = (() => {
  const raw = readJsonSafe(STARTGG_PLAYER_CACHE_FILE, { version: 1, career: {}, eventSets: {}, profiles: {} });
  return {
    version: 1,
    career: (raw?.career && typeof raw.career === 'object') ? raw.career : {},
    eventSets: (raw?.eventSets && typeof raw.eventSets === 'object') ? raw.eventSets : {},
    profiles: (raw?.profiles && typeof raw.profiles === 'object') ? raw.profiles : {}
  };
})();

function saveStartggPlayerCache() {
  // Prune old cache keys to keep disk footprint minimal
  const pruneMap = (obj, maxEntries) => {
    const entries = Object.entries(obj || {});
    if (entries.length <= maxEntries) return obj;
    entries.sort((a, b) => Number(b[1]?.ts || 0) - Number(a[1]?.ts || 0));
    return Object.fromEntries(entries.slice(0, maxEntries));
  };
  startggPlayerCache.career = pruneMap(startggPlayerCache.career, 160);
  startggPlayerCache.eventSets = pruneMap(startggPlayerCache.eventSets, 160);
  startggPlayerCache.profiles = pruneMap(startggPlayerCache.profiles, 160);
  try { writeJsonAtomic(STARTGG_PLAYER_CACHE_FILE, startggPlayerCache); } catch {}
}

function getActiveVsCompetitiveSnap() {
  if (activeTournamentProvider === 'demo' && tournamentSnapshots.demo) {
    return tournamentSnapshots.demo;
  }
  if (tournamentSyncStore?.data) {
    return tournamentSyncStore.data;
  }
  if (activeTournamentProvider && tournamentSnapshots[activeTournamentProvider]) {
    return tournamentSnapshots[activeTournamentProvider];
  }
  return tournamentSnapshots.demo || null;
}

function getActiveVsDisplayPlayers() {
  const vs = currentState?.vs || {};
  if (vs.source === 'custom' && vs.customMatch) {
    return { p1: vs.customMatch.p1 || {}, p2: vs.customMatch.p2 || {} };
  }
  if (vs.source === 'next' && vs.nextMatch?.p1 && vs.nextMatch?.p2) {
    return { p1: vs.nextMatch.p1 || {}, p2: vs.nextMatch.p2 || {} };
  }
  return { p1: currentState?.p1 || {}, p2: currentState?.p2 || {} };
}

function resolveTournamentEntrant(snap, { entrantId = '', playerId = '', name = '' } = {}) {
  const entrants = Array.isArray(snap?.entrants) ? snap.entrants : [];
  const eid = String(entrantId || '').trim();
  const pid = String(playerId || '').trim();
  const nm = String(name || '').trim().toLowerCase();

  if (eid) {
    const hit = entrants.find(e => e.entrantId && String(e.entrantId) === eid);
    if (hit) return hit;
  }
  if (pid) {
    const hit = entrants.find(e => e.playerId && String(e.playerId) === pid);
    if (hit) return hit;
  }
  if (nm && nm !== 'tbd') {
    const exact = entrants.filter(e => String(e.name || '').trim().toLowerCase() === nm);
    // Only auto-associate by gamertag if unambiguous inside this tournament!
    if (exact.length === 1) return exact[0];
  }
  return null;
}

function resolveSideActiveMatchEntrantId(side) {
  const vs = currentState?.vs || {};
  if (vs.source === 'next' && vs.nextMatch) {
    return String(vs.nextMatch[side]?.entrantId || '').trim();
  }
  if (vs.source === 'custom') return '';
  const am = currentState?.activeMatch;
  if (!am) return '';
  if (side === 'p1') return String(am.swapped ? (am.slot2EntrantId || '') : (am.slot1EntrantId || '')).trim();
  return String(am.swapped ? (am.slot1EntrantId || '') : (am.slot2EntrantId || '')).trim();
}

function refreshVsMatchHistoryOnSync(snap, { silent = false } = {}) {
  // Always invalidate cached active-event sets on fresh tournament sync
  startggPlayerCache.eventSets = {};
  const vs = currentState?.vs;
  const wantsHistory = Boolean(vs && (vs.showMatchHistory || (vs.viewMode === 'history' && vs.historyView?.showMatchHistory !== false)));
  if (!snap || !wantsHistory || vs.statsAutoSync === false) return false;
  const { p1, p2 } = getActiveVsDisplayPlayers();
  let changed = false;

  for (const [side, playerObj] of [['p1', p1], ['p2', p2]]) {
    const key = side === 'p1' ? 'p1Stats' : 'p2Stats';
    const curStats = vs[key] || structuredClone(DEFAULT_VS.p1Stats);
    const pName = String(playerObj?.name || '').trim();
    if (!pName || pName.toUpperCase() === 'TBD') continue;
    const sameLinked = curStats.linkedName && curStats.linkedName.toLowerCase() === pName.toLowerCase();
    const hintEntrant = resolveSideActiveMatchEntrantId(side) || (sameLinked ? curStats.entrantId : '');
    const hintPlayer = sameLinked ? curStats.playerId : '';
    const ent = resolveTournamentEntrant(snap, { entrantId: hintEntrant, playerId: hintPlayer, name: pName });
    const history = extractTournamentMatchHistoryFromSnap(snap, {
      entrantId: ent?.entrantId || hintEntrant || '',
      playerId: ent?.playerId || hintPlayer || '',
      name: pName
    });
    const prevJson = JSON.stringify(curStats.matchHistory || []);
    const nextJson = JSON.stringify(history);
    if (prevJson !== nextJson || !sameLinked) {
      const keepPrevPalmares = sameLinked || curStats.source === 'manual' || curStats.source === 'demo';
      currentState.vs[key] = {
        ...curStats,
        entrantId: ent?.entrantId || hintEntrant || (sameLinked ? curStats.entrantId : '') || '',
        playerId: ent?.playerId || hintPlayer || (sameLinked ? curStats.playerId : '') || '',
        userSlug: ent?.userSlug || (sameLinked ? curStats.userSlug : '') || '',
        profileUrl: sameLinked ? (curStats.profileUrl || '') : '',
        linkedName: pName,
        source: (sameLinked && curStats.source === 'startgg') ? 'startgg' : (snap.provider || 'tournament'),
        updatedAt: Date.now(),
        palmares: keepPrevPalmares ? (curStats.palmares || []) : [],
        matchHistory: history
      };
      changed = true;
    }
  }
  if (changed && !silent) {
    currentState._cid = '';
    currentState._seq = 0;
    scheduleStatePersist();
    broadcastState();
  }
  return changed;
}

async function computePlayerCompetitiveStats({
  side = 'p1',
  playerId = '',
  entrantId = '',
  userInput = '',
  name = '',
  filterByGame = false,
  forceRefresh = false,
  includeCareer = true,
  includeEventSets = true
} = {}) {
  const snap = getActiveVsCompetitiveSnap();
  const sggToken = getAuthToken('startgg');
  const activeEventId = (snap?.provider === 'startgg' && snap?.selectedEventId) ? String(snap.selectedEventId) : '';
  const activeVideogameId = (filterByGame && snap?.provider === 'startgg' && snap?.selectedEventVideogameId)
    ? String(snap.selectedEventVideogameId)
    : '';
  const warnings = [];
  let cached = false;

  let resolvedProfile = null;
  let finalPlayerId = String(playerId || '').trim();
  let finalEntrantId = String(entrantId || '').trim();
  let finalUserSlug = '';
  let finalName = String(name || '').trim();

  // 1. Explicit manual Start.gg profile link (URL, user/slug, or Player ID)
  if (userInput && String(userInput).trim()) {
    const inp = String(userInput).trim();
    const cacheKey = `u:${inp.toLowerCase()}`;
    const hit = !forceRefresh ? startggPlayerCache.profiles[cacheKey] : null;
    if (hit && (Date.now() - hit.ts) < CAREER_CACHE_TTL_MS && hit.profile) {
      resolvedProfile = hit.profile;
      cached = true;
    } else {
      resolvedProfile = await resolveStartGGPlayerProfile(inp, sggToken);
      startggPlayerCache.profiles[cacheKey] = { ts: Date.now(), profile: resolvedProfile };
      saveStartggPlayerCache();
    }
    finalPlayerId = resolvedProfile.playerId;
    finalUserSlug = resolvedProfile.userSlug || '';
    if (!finalName && resolvedProfile.gamerTag) finalName = resolvedProfile.gamerTag;
  }

  // 2. Match against currently synced tournament entrants using real IDs first (never guessing on collisions)
  const matchedEntrant = resolveTournamentEntrant(snap, {
    entrantId: finalEntrantId || resolveSideActiveMatchEntrantId(side),
    playerId: finalPlayerId,
    name: finalName
  });
  if (matchedEntrant) {
    if (!finalEntrantId && matchedEntrant.entrantId) finalEntrantId = String(matchedEntrant.entrantId);
    if (!finalPlayerId && matchedEntrant.playerId) finalPlayerId = String(matchedEntrant.playerId);
    if (!finalUserSlug && matchedEntrant.userSlug) finalUserSlug = String(matchedEntrant.userSlug);
    if (!finalName && matchedEntrant.name) finalName = String(matchedEntrant.name);
  }

  // 3. Module A — Career Results from Start.gg (cached 30m server-side; NEVER fabricated!)
  let palmares = [];
  let source = snap?.provider || '';
  if (includeCareer && finalPlayerId) {
    if (!sggToken) {
      warnings.push('No Start.gg API token configured — connect Start.gg in the Tournaments tab to fetch career results.');
    } else {
      const cKey = `p2:${finalPlayerId}:g:${activeVideogameId || 'all'}`;
      const hit = !forceRefresh ? startggPlayerCache.career[cKey] : null;
      if (hit && (Date.now() - hit.ts) < CAREER_CACHE_TTL_MS) {
        palmares = Array.isArray(hit.palmares) ? hit.palmares : [];
        if (!resolvedProfile && hit.profile) resolvedProfile = hit.profile;
        source = 'startgg';
        cached = true;
      } else {
        try {
          const res = await fetchStartGGPlayerCareer(finalPlayerId, sggToken, {
            limit: 20,
            videogameId: activeVideogameId || null
          });
          palmares = Array.isArray(res.palmares) ? res.palmares : [];
          if (res.profile) {
            resolvedProfile = { ...(resolvedProfile || {}), ...res.profile };
            if (!finalUserSlug && res.profile.userSlug) finalUserSlug = res.profile.userSlug;
          }
          startggPlayerCache.career[cKey] = { ts: Date.now(), profile: resolvedProfile, palmares };
          saveStartggPlayerCache();
          source = 'startgg';
        } catch (err) {
          warnings.push(`Start.gg career fetch failed: ${err.message}`);
        }
      }
    }
  } else if (includeCareer && !finalPlayerId && snap?.provider === 'startgg') {
    warnings.push(`Could not reliably identify a Start.gg Player ID for "${finalName || side.toUpperCase()}". Link their Start.gg profile manually.`);
  }

  // 4. Module B — Current Tournament Completed Match History
  let matchHistory = [];
  if (includeEventSets) {
    // 4a. Local instant extraction from synced tournament sets (works for Start.gg, Challonge, Parry.gg & Demo!)
    const localSets = snap
      ? extractTournamentMatchHistoryFromSnap(snap, {
          entrantId: finalEntrantId,
          playerId: finalPlayerId,
          name: finalName
        })
      : [];

    // 4b. When Start.gg token + playerId + activeEventId exist, pull ALL completed sets for this player in the event (including earlier pools!)
    let sggSets = [];
    if (finalPlayerId && activeEventId && sggToken) {
      const eKey = `p:${finalPlayerId}:e:${activeEventId}`;
      const hit = !forceRefresh ? startggPlayerCache.eventSets[eKey] : null;
      if (hit && (Date.now() - hit.ts) < EVENT_SETS_CACHE_TTL_MS) {
        sggSets = Array.isArray(hit.sets) ? hit.sets : [];
      } else {
        try {
          sggSets = await fetchStartGGPlayerEventSets(finalPlayerId, activeEventId, sggToken, { perPage: 15 });
          startggPlayerCache.eventSets[eKey] = { ts: Date.now(), sets: sggSets };
          saveStartggPlayerCache();
        } catch (err) {
          warnings.push(`Start.gg event sets fetch warning: ${err.message}`);
        }
      }
    }

    // Merge deduplicated by setId (prefer Start.gg full player event sets, supplement with local synced sets)
    const seen = new Set();
    for (const item of [...sggSets, ...localSets]) {
      const k = String(item.setId || `${item.opponentName}:${item.roundText}`);
      if (seen.has(k)) continue;
      seen.add(k);
      matchHistory.push(item);
    }
    matchHistory.sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
  }

  const profileUrl = resolvedProfile?.profileUrl
    || (finalUserSlug ? `https://www.start.gg/${finalUserSlug.replace(/^\/+/, '')}` : '');

  return {
    ok: true,
    side,
    cached,
    source: source || (matchHistory.length ? (snap?.provider || 'tournament') : ''),
    warnings,
    resolvedProfile: {
      playerId: finalPlayerId,
      userSlug: finalUserSlug,
      entrantId: finalEntrantId,
      linkedName: finalName || resolvedProfile?.gamerTag || '',
      profileUrl,
      avatar: resolvedProfile?.avatar || matchedEntrant?.avatar || '',
      flag: resolvedProfile?.flag || matchedEntrant?.flag || '',
      region: resolvedProfile?.region || matchedEntrant?.region || ''
    },
    palmares,
    matchHistory
  };
}

function extractNormalizedTournamentSlug(provider, urlOrSlug) {
  const raw = String(urlOrSlug || '').trim();
  if (!raw) return '';
  if (provider === 'challonge') return String(parseChallongeUrl(raw).slug || raw).toLowerCase();
  if (provider === 'parrygg') {
    try { return String(parseParryggUrl(raw).tournamentSlug || raw).toLowerCase(); } catch { return raw.toLowerCase(); }
  }
  const parsed = parseStartGGUrl(raw);
  return String(parsed.tournamentSlug || raw.replace(/^tournament\//i, '')).toLowerCase();
}

function isSameTournamentSlug(provider, newUrlOrSlug, prevSlug) {
  const a = extractNormalizedTournamentSlug(provider, newUrlOrSlug);
  const b = extractNormalizedTournamentSlug(provider, prevSlug);
  return Boolean(a && b && a === b);
}

function buildCleanTournamentStateReset(prev) {
  const emptyTop8Slots = {};
  for (const [sid, def] of Object.entries(DEFAULT_TOP8.sourceSlots || {})) {
    emptyTop8Slots[sid] = {
      id: sid,
      roundText: def.roundText || sid.toUpperCase(),
      state: 'open',
      winnerSide: null,
      p1: { name: 'TBD', sponsor: '', flag: '', region: '', seed: '', character: '', avatar: '', handle: '', score: 0 },
      p2: { name: 'TBD', sponsor: '', flag: '', region: '', seed: '', character: '', avatar: '', handle: '', score: 0 }
    };
  }
  const vsKeepManualLogo = prev?.vs?.logoSource === 'manual';
  const bkKeepManualLogo = prev?.brackets?.logoSource === 'manual';
  const resKeepManualLogo = prev?.results?.logoSource === 'manual';
  const ebKeepManualLogo = prev?.eventBar?.logoSource === 'manual';

  return {
    tournament: 'FGC OPEN CHAMPIONSHIP',
    round: 'WINNERS FINALS',
    activeMatch: null,
    p1: {
      name: 'PLAYER 1',
      sponsor: '',
      flag: '',
      region: '',
      seed: '',
      bracket: '',
      score: 0,
      avatar: '',
      handle: '',
      pronouns: ''
    },
    p2: {
      name: 'PLAYER 2',
      sponsor: '',
      flag: '',
      region: '',
      seed: '',
      bracket: '',
      score: 0,
      avatar: '',
      handle: '',
      pronouns: ''
    },
    vs: {
      nextMatch: null,
      ...(vsKeepManualLogo ? {} : { logoUrl: '', logoSource: '', logoTournamentSlug: '' })
    },
    eventBar: {
      ...(ebKeepManualLogo ? {} : { logoUrl: '', logoSource: '', logoTournamentSlug: '' })
    },
    results: {
      title: 'TOP 8 RESULTS',
      subtitle: 'TOURNAMENT FINALS',
      entrantsCount: '',
      linkedProvider: '',
      linkedTournament: '',
      tournamentStatus: '',
      standingsStatus: 'provisional',
      lastSyncAt: 0,
      placements: structuredClone(DEFAULT_RESULTS.placements),
      ...(resKeepManualLogo ? {} : { logoUrl: '', logoSource: '', logoTournamentSlug: '' })
    },
    top8: {
      sourceSlots: { __replace: true, ...emptyTop8Slots },
      manualOverrides: {},
      lastBracketSyncAt: 0
    },
    brackets: {
      mode: 'top8-de',
      bracketCut: 8,
      bracketSide: 'both',
      poolView: 'overview',
      title: '',
      subtitle: '',
      badgeText: '',
      bracketPhaseId: '',
      bracketPhaseName: '',
      bracketTree: null,
      availablePhases: [],
      pools: [],
      poolsPhaseId: '',
      poolsPage: 0,
      poolTreePoolId: '',
      poolTreeTitle: '',
      poolTreeData: null,
      poolTreeSlots: {},
      top16Rows: [],
      standingsPage: 0,
      standingsStatus: 'provisional',
      entrants: [],
      entrantsCount: 0,
      rosterFilterPool: '',
      rosterFilterStatus: 'all',
      rosterSearch: '',
      dataOrigin: 'local',
      lifecycleState: '',
      bracketNotice: '',
      ...(bkKeepManualLogo ? {} : { logoUrl: '', logoSource: '', logoTournamentSlug: '' })
    }
  };
}

function saveTournamentSyncStore() {
  try {
    writeJsonAtomic(TOURNAMENT_SYNC_FILE, tournamentSyncStore);
  } catch (err) {
    console.error('[tournament-sync] Failed to persist tournament-sync.json:', err.message);
  }
}

function getProviderSnap(prov) {
  return (prov && Object.prototype.hasOwnProperty.call(tournamentSnapshots, prov)) ? tournamentSnapshots[prov] : null;
}

function getActiveTournamentSnap() {
  return getProviderSnap(activeTournamentProvider)
    || tournamentSnapshots.startgg
    || tournamentSnapshots.challonge
    || tournamentSnapshots.parrygg
    || tournamentSnapshots.demo
    || null;
}

function summarizeTournamentStatus() {
  const providers = {};
  for (const key of ['startgg', 'challonge', 'parrygg', 'demo']) {
    const s = tournamentSnapshots[key];
    providers[key] = s ? {
      connected: true,
      name: s.tournament?.name || key.toUpperCase(),
      slug: s.tournament?.slug || '',
      gameId: s.gameId || '',
      setsCount: Array.isArray(s.sets) ? s.sets.length : 0,
      seedsCount: Array.isArray(s.seeds) ? s.seeds.length : 0
    } : { connected: false };
  }
  return { activeProvider: activeTournamentProvider, providers };
}

if (!fs.existsSync(STATE_FILE)) writeJsonAtomic(STATE_FILE, currentState);
if (!fs.existsSync(PLAYERS_FILE)) writeJsonAtomic(PLAYERS_FILE, playersDb);
if (!fs.existsSync(PRESETS_FILE)) writeJsonAtomic(PRESETS_FILE, presetsDb);
if (!fs.existsSync(INTEGRATIONS_FILE)) writeJsonAtomic(INTEGRATIONS_FILE, integrationsCfg);
if (!fs.existsSync(HISTORY_FILE)) writeJsonAtomic(HISTORY_FILE, historyDb);
if (!fs.existsSync(FONTS_FILE)) writeJsonAtomic(FONTS_FILE, fontsDb);

function mergeImportedPlayers(list) {
  let added = 0;
  for (const item of (list || [])) {
    if (!item?.name || !String(item.name).trim()) continue;
    const sNum = cleanSeedNum(item.seed ?? item.initialSeed);
    const clean = {
      name: String(item.name).trim(),
      sponsor: String(item.sponsor || '').trim(),
      flag: String(item.flag || '').trim().toUpperCase(),
      region: String(item.region || '').trim().toUpperCase(),
      character: String(item.character || '').trim(),
      pronouns: String(item.pronouns || '').trim(),
      handle: String(item.handle || '').trim(),
      seed: sNum ? String(sNum) : '',
      avatar: String(item.avatar || '').trim()
    };
    const idx = playersDb.findIndex(p => p.name.toLowerCase() === clean.name.toLowerCase());
    if (idx >= 0) {
      // Preserve existing character/region/avatar if incoming doesn't specify one
      playersDb[idx] = {
        ...playersDb[idx],
        sponsor: clean.sponsor || playersDb[idx].sponsor,
        flag: clean.flag || playersDb[idx].flag,
        region: clean.region || playersDb[idx].region,
        character: clean.character || playersDb[idx].character,
        pronouns: clean.pronouns || playersDb[idx].pronouns || '',
        handle: clean.handle || playersDb[idx].handle || '',
        seed: clean.seed || playersDb[idx].seed || '',
        avatar: clean.avatar || playersDb[idx].avatar || ''
      };
    } else {
      playersDb.unshift(clean);
      added++;
    }
  }
  playersDb = playersDb.slice(0, 400);
  writeJsonAtomic(PLAYERS_FILE, playersDb);
  broadcastPlayers();
  return { added, total: playersDb.length };
}

/** Connected SSE clients with live session metadata (Phase 7) */
const sseSessions = new Map(); // res -> session record
let sseSeqId = 0;
let sessionsBroadcastTimer = null;

const CLIENT_LABELS = {
  scorebar: 'Scorebar Overlay',
  vs: 'VS Splash Overlay',
  results: 'Top 8 / Results Overlay',
  brackets: 'Brackets & Pools Overlay',
  audio: 'Dedicated Audio Hub',
  panel: 'Control Panel',
  other: 'Overlay / Client'
};

function parseClientBrowser(ua = '', isObsFlag = false) {
  const s = String(ua || '');
  if (isObsFlag || /\bOBS\b/i.test(s)) return 'OBS Studio';
  if (/Edg\//i.test(s)) return 'Microsoft Edge';
  if (/OPR\/|Opera/i.test(s)) return 'Opera';
  if (/Firefox\//i.test(s)) return 'Firefox';
  if (/Chrome\//i.test(s)) return /Mobile|Android/i.test(s) ? 'Chrome Mobile' : 'Chrome / Chromium';
  if (/Safari\//i.test(s) && !/Chrome/i.test(s)) return /iPhone|iPad/i.test(s) ? 'Safari iOS' : 'Safari';
  if (/CEF/i.test(s)) return 'OBS / CEF';
  return 'Browser Client';
}

function normalizeClientIp(req) {
  const raw = String(req.socket?.remoteAddress || '').trim();
  if (raw === '::1' || raw === '::ffff:127.0.0.1' || raw === '127.0.0.1') return '127.0.0.1';
  return raw.replace(/^::ffff:/, '') || 'local';
}

function pruneDeadSessions() {
  for (const [res] of sseSessions) {
    if (res.destroyed || res.writableEnded) {
      sseSessions.delete(res);
    }
  }
}

function getSessionsSnapshot() {
  pruneDeadSessions();
  const now = Date.now();
  const list = [];
  let obsCount = 0;
  let localBrowserCount = 0;
  let lanCount = 0;
  let panelCount = 0;
  let overlayCount = 0;

  for (const [, meta] of sseSessions) {
    if (meta.isObs) obsCount++;
    else if (meta.isLocal) localBrowserCount++;
    else lanCount++;
    if (meta.client === 'panel') panelCount++;
    else overlayCount++;

    list.push({
      id: meta.id,
      client: meta.client,
      label: meta.label,
      source: meta.source,
      isObs: meta.isObs,
      isLocal: meta.isLocal,
      ip: meta.ip,
      browser: meta.browser,
      connectedAt: meta.connectedAt,
      uptimeSec: Math.max(0, Math.floor((now - meta.connectedAt) / 1000))
    });
  }
  list.sort((a, b) => a.connectedAt - b.connectedAt);

  return {
    ok: true,
    version: APP_VERSION,
    port: PORT,
    startedAt: SERVER_STARTED_AT,
    uptimeSec: Math.max(0, Math.floor((now - SERVER_STARTED_AT) / 1000)),
    memoryMb: Math.round((process.memoryUsage().rss / (1024 * 1024)) * 10) / 10,
    activeClients: list.length,
    maxClients: MAX_SSE_CLIENTS,
    browserHttp1Limit: BROWSER_HTTP1_LIMIT,
    breakdown: {
      obs: obsCount,
      localBrowser: localBrowserCount,
      lan: lanCount,
      panel: panelCount,
      overlays: overlayCount
    },
    sessions: list
  };
}

function sseWriteAll(payload) {
  let dropped = false;
  for (const [res] of sseSessions) {
    if (res.destroyed || res.writableEnded) {
      sseSessions.delete(res);
      dropped = true;
      continue;
    }
    try {
      res.write(payload);
    } catch {
      sseSessions.delete(res);
      dropped = true;
    }
  }
  if (dropped) scheduleSessionsBroadcast();
}

function scheduleSessionsBroadcast() {
  if (sessionsBroadcastTimer) return;
  sessionsBroadcastTimer = setTimeout(() => {
    sessionsBroadcastTimer = null;
    const snap = getSessionsSnapshot();
    const payload = `event: sessions\ndata: ${JSON.stringify(snap)}\n\n`;
    for (const [res] of sseSessions) {
      try { res.write(payload); } catch { sseSessions.delete(res); }
    }
  }, 120);
  sessionsBroadcastTimer.unref?.();
}

// Debounced atomic disk persistence for high-frequency slider updates (RAM + SSE stay 0ms instant!)
let statePersistTimer = null;
let statePersistMaxTimer = null;
let stateDirty = false;

function flushStatePersist() {
  if (statePersistTimer) { clearTimeout(statePersistTimer); statePersistTimer = null; }
  if (statePersistMaxTimer) { clearTimeout(statePersistMaxTimer); statePersistMaxTimer = null; }
  if (!stateDirty) return;
  stateDirty = false;
  try { writeJsonAtomic(STATE_FILE, currentState, { keepBackup: true }); } catch { }
}

function scheduleStatePersist() {
  stateDirty = true;
  if (statePersistTimer) clearTimeout(statePersistTimer);
  statePersistTimer = setTimeout(flushStatePersist, 150);
  if (!statePersistMaxTimer) {
    statePersistMaxTimer = setTimeout(flushStatePersist, 600);
  }
}

process.on('beforeExit', flushStatePersist);
process.on('SIGINT', () => { flushStatePersist(); process.exit(0); });
process.on('SIGTERM', () => { flushStatePersist(); process.exit(0); });

const COMPRESSIBLE_EXT = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg']);
const GZIP_CACHE = new Map(); // cacheKey -> Buffer (max 80 entries)

function getGzippedFile(fullPath, cacheKey, cb) {
  const hit = GZIP_CACHE.get(cacheKey);
  if (hit) return cb(null, hit);
  fs.readFile(fullPath, (readErr, raw) => {
    if (readErr) return cb(readErr);
    zlib.gzip(raw, { level: 6 }, (gzErr, gzBuf) => {
      if (gzErr) return cb(gzErr);
      if (GZIP_CACHE.size >= 80) {
        const oldestKey = GZIP_CACHE.keys().next().value;
        if (oldestKey) GZIP_CACHE.delete(oldestKey);
      }
      GZIP_CACHE.set(cacheKey, gzBuf);
      cb(null, gzBuf);
    });
  });
}

function broadcastState() {
  sseWriteAll(`event: state\ndata: ${JSON.stringify(currentState)}\n\n`);
}

function broadcastFonts() {
  sseWriteAll(`event: fonts\ndata: ${JSON.stringify(fontsDb)}\n\n`);
}

function broadcastSfx() {
  sseWriteAll(`event: sfx\ndata: ${JSON.stringify(sfxMgr.listCustomSfx())}\n\n`);
}

function broadcastAudio(audioEv) {
  if (!audioEv) return;
  sseWriteAll(`event: audio\ndata: ${JSON.stringify(audioEv)}\n\n`);
}

function broadcastBranding() {
  try {
    sseWriteAll(`event: branding\ndata: ${JSON.stringify(assets.listTeamSponsorLogos())}\n\n`);
  } catch {}
}

// Ephemeral RAM-only runtime status reported by autonomous brackets.html carousel (never written to disk!)
let bracketsCarouselRuntime = {
  active: false,
  enabled: false,
  paused: false,
  fallbackEmpty: false,
  slideId: '',
  slideIndex: -1,
  totalSlides: 0,
  view: '',
  poolId: '',
  poolName: '',
  poolIndex: -1,
  totalPools: 0,
  waitingForScroll: false,
  updatedAt: 0
};
let bracketsCarouselCmdSeq = 0;

function broadcastBracketsCarouselCmd(cmd) {
  if (!cmd) return;
  sseWriteAll(`event: brackets-carousel-cmd\ndata: ${JSON.stringify(cmd)}\n\n`);
}

function broadcastBracketsCarouselStatus() {
  const payload = `event: brackets-carousel-status\ndata: ${JSON.stringify(bracketsCarouselRuntime)}\n\n`;
  for (const [res, meta] of sseSessions) {
    if (meta?.client !== 'panel') continue;
    try {
      res.write(payload);
    } catch {
      sseSessions.delete(res);
    }
  }
}

// Ephemeral RAM-only runtime status reported by autonomous vs.html carousel (never written to disk!)
let vsCarouselRuntime = {
  active: false,
  enabled: false,
  paused: false,
  fallbackEmpty: false,
  slideId: '',
  slideIndex: -1,
  totalSlides: 0,
  view: '',
  waitingForScroll: false,
  updatedAt: 0
};
let vsCarouselCmdSeq = 0;

function broadcastVsCarouselCmd(cmd) {
  if (!cmd) return;
  sseWriteAll(`event: vs-carousel-cmd\ndata: ${JSON.stringify(cmd)}\n\n`);
}

function broadcastVsCarouselStatus() {
  const hasLiveOverlay = Array.from(sseSessions.values()).some(s => s.client === 'vs');
  const payload = `event: vs-carousel-status\ndata: ${JSON.stringify({ ...vsCarouselRuntime, hasLiveOverlay })}\n\n`;
  for (const [res, meta] of sseSessions) {
    if (meta?.client !== 'panel') continue;
    try {
      res.write(payload);
    } catch {
      sseSessions.delete(res);
    }
  }
}

// Broadcast centralized tournament sync updates ONLY to Control Panel & OBS Dock clients (NEVER to OBS overlays!)
function broadcastTournamentSync() {
  const payload = `event: tournament\ndata: ${JSON.stringify(tournamentSyncStore)}\n\n`;
  for (const [res, meta] of sseSessions) {
    if (meta?.client !== 'panel') continue;
    try {
      res.write(payload);
    } catch {
      sseSessions.delete(res);
    }
  }
}

// Broadcast active provider + Demo snapshot ONLY to Control Panel & OBS Dock clients so Demo & provider switches stay live!
function getTournamentActivePayload() {
  const demo = tournamentSnapshots.demo;
  return {
    activeProvider: activeTournamentProvider || tournamentSyncStore?.data?.provider || (demo ? 'demo' : null),
    demoData: demo ? {
      provider: 'demo',
      tournament: demo.tournament || null,
      selectedEventName: demo.selectedEventName || '',
      sets: Array.isArray(demo.sets) ? demo.sets : [],
      streamQueue: Array.isArray(demo.streamQueue) ? demo.streamQueue : [],
      entrants: Array.isArray(demo.entrants) ? demo.entrants : []
    } : null
  };
}

function broadcastTournamentActive() {
  const payload = `event: tournament-active\ndata: ${JSON.stringify(getTournamentActivePayload())}\n\n`;
  for (const [res, meta] of sseSessions) {
    if (meta?.client !== 'panel') continue;
    try {
      res.write(payload);
    } catch {
      sseSessions.delete(res);
    }
  }
}

// Broadcast saved Players DB ONLY to Control Panel & OBS Dock clients
function broadcastPlayers() {
  const payload = `event: players\ndata: ${JSON.stringify(playersDb)}\n\n`;
  for (const [res, meta] of sseSessions) {
    if (meta?.client !== 'panel') continue;
    try {
      res.write(payload);
    } catch {
      sseSessions.delete(res);
    }
  }
}

// Broadcast Team Battle Layer 1 state to Control Panel clients
function broadcastTeamBattle() {
  const payload = `event: teambattle\ndata: ${JSON.stringify(tbMgr.getState())}\n\n`;
  for (const [res, meta] of sseSessions) {
    if (meta?.client !== 'panel') continue;
    try {
      res.write(payload);
    } catch {
      sseSessions.delete(res);
    }
  }
}

function broadcastCustomOverlays() {
  sseWriteAll(`event: custom-overlays\ndata: ${JSON.stringify(customOvMgr.list())}\n\n`);
}

// Keep-alive heartbeat so OBS CEF never drops the SSE socket
setInterval(() => {
  sseWriteAll(': ping\n\n');
}, 20000).unref();

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.webm': 'audio/webm'
};

const VIRTUAL_IFACE_RE = /radmin|hamachi|tailscale|zerotier|wireguard|nordlynx|openvpn|proton|mullvad|wintun|vpn|vethernet|wsl|hyper-v|virtualbox|vmware|vbox|docker|loopback|bluetooth|npcap|tap-?windows|\btap\b|\btun\b/i;

function classifyIpv4(name, ip) {
  const parts = String(ip || '').split('.').map(Number);
  const [a, b, c] = parts;
  const isLinkLocal = a === 169 && b === 254;
  const isRadminOrHamachi = a === 26 || a === 25;
  const isCgnat = a === 100 && b >= 64 && b <= 127;
  const isVboxHostOnly = a === 192 && b === 168 && c === 56;
  const isRfc1918 = (a === 192 && b === 168) || a === 10 || (a === 172 && b >= 16 && b <= 31);
  const isVirtualName = VIRTUAL_IFACE_RE.test(name || '');

  let kind = 'lan';
  let score = 0;

  if (isLinkLocal) {
    kind = 'virtual';
    score = -200;
  } else if (isRadminOrHamachi || isCgnat || isVboxHostOnly || isVirtualName) {
    kind = (isRadminOrHamachi || isCgnat || /radmin|hamachi|tailscale|zerotier|wireguard|vpn/i.test(name || '')) ? 'vpn' : 'virtual';
    score = -100;
  } else {
    if (a === 192 && b === 168) score += 60;
    else if (a === 10) score += 50;
    else if (a === 172 && b >= 16 && b <= 31) score += 45;
    else score += 10;
    if (/wi-?fi|wlan|wireless/i.test(name || '')) score += 30;
    else if (/ethernet|eth\d|en\d|local area/i.test(name || '')) score += 25;
    if (!isRfc1918) score -= 20;
  }

  return { name, ip, kind, score };
}

function getRankedNetworkInterfaces() {
  const nets = os.networkInterfaces();
  const list = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        list.push(classifyIpv4(name, net.address));
      }
    }
  }
  return list.sort((x, y) => y.score - x.score);
}

function getLanIps() {
  const ranked = getRankedNetworkInterfaces();
  const physical = ranked.filter(x => x.kind === 'lan');
  if (physical.length) return physical.map(x => x.ip);
  return ranked.filter(x => x.score > -150).map(x => x.ip);
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(body);
}

const LOOPBACK_ONLY_API_ROUTES = new Set([
  '/api/update/apply',
  '/api/update/restart',
  '/api/assets/clear-pack',
  '/api/integrations',
  '/api/tournament/report',
  '/api/export/png'
]);

function isAllowedHostHeader(rawHost) {
  const h = String(rawHost || '').trim().toLowerCase();
  if (!h) return true;
  const hostNoPort = h.startsWith('[') ? h.slice(0, h.indexOf(']') + 1) : h.split(':')[0];
  if (hostNoPort === 'localhost' || hostNoPort === '127.0.0.1' || hostNoPort === '[::1]' || hostNoPort === '::1') return true;
  const lanIps = getRankedNetworkInterfaces().map(n => n.ip);
  return lanIps.includes(hostNoPort);
}

function isSameOriginHeader(req) {
  const origin = String(req.headers.origin || '').trim();
  if (!origin) return true;
  if (origin === 'null') return false;
  try {
    const u = new URL(origin);
    const reqHost = String(req.headers.host || '').trim().toLowerCase();
    return Boolean(reqHost) && u.host.toLowerCase() === reqHost;
  } catch {
    return false;
  }
}

function sendBodyError(res, err) {
  const code = Number(err?.status) === 413 ? 413 : 400;
  return sendJson(res, code, { error: err?.message || 'Invalid request payload' });
}

function readRawBuffer(req, maxBytes = 48 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;
    req.on('data', chunk => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > maxBytes) {
        settled = true;
        const err = new Error(`Upload exceeds ${Math.round(maxBytes / 1024 / 1024)} MB limit`);
        err.status = 413;
        req.pause();
        reject(err);
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks));
    });
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function readBody(req, maxBytes = 512 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;
    let settled = false;
    req.on('data', chunk => {
      if (settled) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      totalBytes += buf.length;
      if (totalBytes > maxBytes) {
        settled = true;
        const err = new Error(`Payload too large (max ${Math.round(maxBytes / 1024)} KB)`);
        err.status = 413;
        req.pause();
        reject(err);
        return;
      }
      chunks.push(buf);
    });
    req.on('end', () => {
      if (settled) return;
      settled = true;
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch (e) {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    });
  });
}

function deepMergeState(prev, patch) {
  let nextVs = prev.vs || structuredClone(DEFAULT_VS);
  if (patch.vs) {
    let nextMatchVal = nextVs.nextMatch;
    if (patch.vs.nextMatch === null) {
      nextMatchVal = null;
    } else if (patch.vs.nextMatch) {
      const incoming = patch.vs.nextMatch;
      // Full replacement when a new queue set is loaded; partial merge when editing p1/p2 character
      if (incoming.setId !== undefined || (incoming.p1 && incoming.p2)) {
        nextMatchVal = incoming;
      } else if (nextVs.nextMatch) {
        nextMatchVal = {
          ...nextVs.nextMatch,
          ...incoming,
          p1: incoming.p1 ? { ...(nextVs.nextMatch.p1 || {}), ...incoming.p1 } : nextVs.nextMatch.p1,
          p2: incoming.p2 ? { ...(nextVs.nextMatch.p2 || {}), ...incoming.p2 } : nextVs.nextMatch.p2
        };
      } else {
        nextMatchVal = incoming;
      }
    }
    let nextMuArtPos = (nextVs.matchupArtPos && typeof nextVs.matchupArtPos === 'object') ? { ...nextVs.matchupArtPos } : {};
    if (patch.vs.matchupArtPos === null) {
      nextMuArtPos = {};
    } else if (patch.vs.matchupArtPos && typeof patch.vs.matchupArtPos === 'object') {
      if (patch.vs.matchupArtPos.__replace || patch._cid || Object.keys(patch.vs.matchupArtPos).length === 0) {
        const clean = { ...patch.vs.matchupArtPos };
        delete clean.__replace;
        nextMuArtPos = clean;
      } else {
        for (const [k, v] of Object.entries(patch.vs.matchupArtPos)) {
          if (v === null) delete nextMuArtPos[k];
          else if (v && typeof v === 'object') nextMuArtPos[k] = { ...(nextMuArtPos[k] || {}), ...v };
        }
      }
    }
    const validVsModes = ['1v1', 'matchup-2x2', 'team-battle', 'history'];
    const mergedViewMode = patch.vs.viewMode !== undefined
      ? (validVsModes.includes(patch.vs.viewMode) ? patch.vs.viewMode : '1v1')
      : (validVsModes.includes(nextVs.viewMode) ? nextVs.viewMode : '1v1');
    nextVs = {
      ...nextVs,
      ...patch.vs,
      viewMode: mergedViewMode,
      preferredPackByGame: patch.vs.preferredPackByGame && typeof patch.vs.preferredPackByGame === 'object' && !Array.isArray(patch.vs.preferredPackByGame)
        ? { ...(nextVs.preferredPackByGame || {}), ...patch.vs.preferredPackByGame }
        : (nextVs.preferredPackByGame || {}),
      matchupArtPos: nextMuArtPos,
      nextMatch: nextMatchVal,
      historyView: patch.vs.historyView
        ? (() => {
            const prevHv = nextVs.historyView || structuredClone(DEFAULT_VS.historyView);
            const incHv = patch.vs.historyView;
            let nextOv = (prevHv.overrides && typeof prevHv.overrides === 'object') ? { ...prevHv.overrides } : {};
            if (incHv.overrides === null) {
              nextOv = {};
            } else if (incHv.overrides && typeof incHv.overrides === 'object') {
              if (incHv.overrides.__replace) {
                const clean = structuredClone(incHv.overrides);
                delete clean.__replace;
                nextOv = clean;
              } else {
                for (const [k, v] of Object.entries(incHv.overrides)) {
                  if (v === undefined) continue;
                  if (v === null) delete nextOv[k];
                  else if (typeof v === 'object' && !Array.isArray(v) && nextOv[k] && typeof nextOv[k] === 'object' && !Array.isArray(nextOv[k])) {
                    nextOv[k] = { ...nextOv[k], ...v };
                  } else {
                    nextOv[k] = v;
                  }
                }
              }
            }
            return {
              ...prevHv,
              ...incHv,
              overrides: nextOv
            };
          })()
        : (nextVs.historyView || structuredClone(DEFAULT_VS.historyView)),
      p1Stats: patch.vs.p1Stats
        ? {
          ...(nextVs.p1Stats || structuredClone(DEFAULT_VS.p1Stats)),
          ...patch.vs.p1Stats,
          palmares: Array.isArray(patch.vs.p1Stats.palmares) ? patch.vs.p1Stats.palmares : (nextVs.p1Stats?.palmares || []),
          matchHistory: Array.isArray(patch.vs.p1Stats.matchHistory) ? patch.vs.p1Stats.matchHistory : (nextVs.p1Stats?.matchHistory || [])
        }
        : (nextVs.p1Stats || structuredClone(DEFAULT_VS.p1Stats)),
      p2Stats: patch.vs.p2Stats
        ? {
          ...(nextVs.p2Stats || structuredClone(DEFAULT_VS.p2Stats)),
          ...patch.vs.p2Stats,
          palmares: Array.isArray(patch.vs.p2Stats.palmares) ? patch.vs.p2Stats.palmares : (nextVs.p2Stats?.palmares || []),
          matchHistory: Array.isArray(patch.vs.p2Stats.matchHistory) ? patch.vs.p2Stats.matchHistory : (nextVs.p2Stats?.matchHistory || [])
        }
        : (nextVs.p2Stats || structuredClone(DEFAULT_VS.p2Stats)),
      customMatch: patch.vs.customMatch
        ? {
          ...(nextVs.customMatch || DEFAULT_VS.customMatch),
          ...patch.vs.customMatch,
          p1: patch.vs.customMatch.p1
            ? { ...(nextVs.customMatch?.p1 || DEFAULT_VS.customMatch.p1), ...patch.vs.customMatch.p1 }
            : (nextVs.customMatch?.p1 || DEFAULT_VS.customMatch.p1),
          p2: patch.vs.customMatch.p2
            ? { ...(nextVs.customMatch?.p2 || DEFAULT_VS.customMatch.p2), ...patch.vs.customMatch.p2 }
            : (nextVs.customMatch?.p2 || DEFAULT_VS.customMatch.p2)
        }
        : nextVs.customMatch
    };
  }
  const nextResults = patch.results
    ? {
      ...(prev.results || structuredClone(DEFAULT_RESULTS)),
      ...patch.results,
      placements: Array.isArray(patch.results.placements)
        ? Array.from({ length: Math.max(12, patch.results.placements.length) }, (_, i) => ({
          ...(DEFAULT_RESULTS.placements[i] || { place: 9, secondaryChars: [] }),
          ...(prev.results?.placements?.[i] || {}),
          ...(patch.results.placements[i] || {})
        })).slice(0, 12)
        : (prev.results?.placements || structuredClone(DEFAULT_RESULTS.placements))
    }
    : (prev.results || structuredClone(DEFAULT_RESULTS));
  const baseTop8 = prev.top8 || structuredClone(DEFAULT_TOP8);
  let nextTop8SourceSlots = baseTop8.sourceSlots || structuredClone(DEFAULT_TOP8.sourceSlots);
  if (patch.top8 && patch.top8.sourceSlots !== undefined) {
    const incomingSlots = patch.top8.sourceSlots;
    if (!incomingSlots || typeof incomingSlots !== 'object' || Object.keys(incomingSlots).length === 0) {
      nextTop8SourceSlots = {};
    } else if (incomingSlots.__replace === true) {
      const cleanSlots = { ...incomingSlots };
      delete cleanSlots.__replace;
      nextTop8SourceSlots = cleanSlots;
    } else {
      nextTop8SourceSlots = { ...(baseTop8.sourceSlots || {}), ...incomingSlots };
    }
  }
  const nextTop8 = patch.top8
    ? {
      ...baseTop8,
      ...patch.top8,
      sourceSlots: nextTop8SourceSlots,
      manualOverrides: patch.top8.manualOverrides !== undefined
        ? patch.top8.manualOverrides
        : (baseTop8.manualOverrides || {})
    }
    : baseTop8;
  const baseBrackets = prev.brackets || structuredClone(DEFAULT_BRACKETS);
  const nextBrackets = patch.brackets
    ? {
      ...baseBrackets,
      ...patch.brackets,
      bracketCut: normalizeBracketCut(patch.brackets.bracketCut ?? baseBrackets.bracketCut ?? 8),
      pools: Array.isArray(patch.brackets.pools) ? patch.brackets.pools : (baseBrackets.pools || structuredClone(DEFAULT_BRACKETS.pools)),
      poolTreeSlots: patch.brackets.poolTreeSlots !== undefined ? patch.brackets.poolTreeSlots : (baseBrackets.poolTreeSlots || structuredClone(DEFAULT_BRACKETS.poolTreeSlots)),
      poolTreeData: patch.brackets.poolTreeData !== undefined ? patch.brackets.poolTreeData : (baseBrackets.poolTreeData ?? structuredClone(DEFAULT_BRACKETS.poolTreeData)),
      bracketTree: patch.brackets.bracketTree !== undefined ? patch.brackets.bracketTree : (baseBrackets.bracketTree ?? structuredClone(DEFAULT_BRACKETS.bracketTree)),
      availablePhases: Array.isArray(patch.brackets.availablePhases) ? patch.brackets.availablePhases : (baseBrackets.availablePhases || []),
      top16Rows: Array.isArray(patch.brackets.top16Rows) ? patch.brackets.top16Rows : (baseBrackets.top16Rows || structuredClone(DEFAULT_BRACKETS.top16Rows)),
      entrants: Array.isArray(patch.brackets.entrants) ? patch.brackets.entrants : (baseBrackets.entrants || structuredClone(DEFAULT_BRACKETS.entrants))
    }
    : baseBrackets;
  const next = {
    ...prev,
    ...patch,
    p1: patch.p1 ? { ...prev.p1, ...patch.p1 } : prev.p1,
    p2: patch.p2 ? { ...prev.p2, ...patch.p2 } : prev.p2,
    commentators: patch.commentators
      ? { ...DEFAULT_STATE.commentators, ...(prev.commentators || {}), ...patch.commentators }
      : { ...DEFAULT_STATE.commentators, ...(prev.commentators || {}) },
    eventBar: patch.eventBar
      ? { ...DEFAULT_STATE.eventBar, ...(prev.eventBar || {}), ...patch.eventBar }
      : { ...DEFAULT_STATE.eventBar, ...(prev.eventBar || {}) },
    tweaks: patch.tweaks ? { ...prev.tweaks, ...patch.tweaks } : prev.tweaks,
    layoutPos: patch.layoutPos
      ? { ...DEFAULT_STATE.layoutPos, ...(prev.layoutPos || {}), ...patch.layoutPos }
      : { ...DEFAULT_STATE.layoutPos, ...(prev.layoutPos || {}) },
    style: patch.style ? { ...prev.style, ...patch.style } : prev.style,
    vs: nextVs,
    results: nextResults,
    top8: nextTop8,
    brackets: nextBrackets,
    bracketsCarousel: patch.bracketsCarousel
      ? normalizeBracketsCarousel({
          ...normalizeBracketsCarousel(prev.bracketsCarousel),
          ...patch.bracketsCarousel,
          ...(patch.bracketsCarousel.slides === undefined
            ? { slides: normalizeBracketsCarousel(prev.bracketsCarousel).slides }
            : {})
        })
      : normalizeBracketsCarousel(prev.bracketsCarousel),
    vsCarousel: patch.vsCarousel
      ? normalizeVsCarousel({
          ...normalizeVsCarousel(prev.vsCarousel),
          ...patch.vsCarousel,
          ...(patch.vsCarousel.slides === undefined
            ? { slides: normalizeVsCarousel(prev.vsCarousel).slides }
            : {})
        })
      : normalizeVsCarousel(prev.vsCarousel),
    scorebarMode: patch.scorebarMode !== undefined
      ? (patch.scorebarMode === 'team-battle' ? 'team-battle' : 'normal')
      : (prev.scorebarMode === 'team-battle' ? 'team-battle' : 'normal'),
    teamBattleLive: patch.teamBattleLive
      ? {
        ...(prev.teamBattleLive || { scorebarPublishedAt: 0, vsPublishedAt: 0, scorebar: null, vs: null }),
        ...patch.teamBattleLive
      }
      : (prev.teamBattleLive || { scorebarPublishedAt: 0, vsPublishedAt: 0, scorebar: null, vs: null }),
    audio: patch.audio ? mergeAudioState(prev.audio, patch.audio) : normalizeAudioState(prev.audio),
    dockConfig: patch.dockConfig
      ? { ...DEFAULT_DOCK_CONFIG, ...(prev.dockConfig || {}), ...patch.dockConfig }
      : { ...DEFAULT_DOCK_CONFIG, ...(prev.dockConfig || {}) },
    updatedAt: Date.now()
  };
  delete next._silentAudio;
  return next;
}

/* ============================================================================
   GITHUB RELEASES VERSION CHECKER & DATA-SAFE 1-CLICK SELF-UPDATER (0 DEPS)
   ============================================================================ */
let updateCache = null;

function parseSemver(raw) {
  const m = String(raw || '').trim().replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [0, 0, 0];
}

export function compareSemver(a, b) {
  const pa = parseSemver(a), pb = parseSemver(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

export function isAllowedUpdateHost(urlStr) {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== 'https:') return false;
    const allowed = [
      'github.com',
      'api.github.com',
      'objects.githubusercontent.com',
      'codeload.github.com',
      'release-assets.githubusercontent.com'
    ];
    return allowed.some(h => u.hostname === h || u.hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

async function checkGithubUpdate(force = false) {
  const now = Date.now();
  if (!force && updateCache && (now - updateCache.checkedAt) < 10 * 60 * 1000) {
    return updateCache;
  }
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, {
      headers: {
        'User-Agent': `FGC-Open-Scorebars/${APP_VERSION}`,
        'Accept': 'application/vnd.github+json'
      },
      signal: AbortSignal.timeout(6500)
    });
    if (!res.ok) throw new Error(`GitHub API HTTP ${res.status}`);
    const rel = await res.json();
    const latestTag = String(rel.tag_name || '').trim();
    const latestVersion = latestTag.replace(/^v/i, '') || APP_VERSION;
    const cmp = compareSemver(latestVersion, APP_VERSION);
    const status = cmp > 0 ? 'update-available' : (cmp < 0 ? 'ahead' : 'up-to-date');
    const zipAsset = (Array.isArray(rel.assets) ? rel.assets : []).find(a =>
      /\.zip$/i.test(String(a?.name || '')) && a?.browser_download_url
    );
    const downloadUrl = zipAsset?.browser_download_url || rel.zipball_url || '';
    const notesRaw = String(rel.body || '').replace(/\r\n/g, '\n').trim();
    const currentReleaseUrl = `https://github.com/${GITHUB_REPO}/releases/tag/v${APP_VERSION}`;
    const latestReleaseUrl = String(rel.html_url || `https://github.com/${GITHUB_REPO}/releases/tag/${latestTag || `v${latestVersion}`}`);
    const latestHighlights = summarizeReleaseNotesMarkdown(notesRaw, 6);
    const result = {
      status,
      currentVersion: APP_VERSION,
      latestVersion,
      latestTag: latestTag || `v${latestVersion}`,
      releaseTitle: String(rel.name || latestTag || `v${latestVersion}`).trim(),
      releaseUrl: latestReleaseUrl,
      currentReleaseUrl,
      targetReleaseUrl: status === 'update-available' ? latestReleaseUrl : currentReleaseUrl,
      publishedAt: rel.published_at || '',
      downloadUrl,
      assetName: zipAsset?.name || `FGC-Open-Scorebars-${latestTag}.zip`,
      assetSize: Number(zipAsset?.size || 0),
      notes: notesRaw.slice(0, 1400),
      latestHighlights,
      currentHighlights: RELEASE_HIGHLIGHTS[APP_VERSION] || null,
      checkedAt: now
    };
    updateCache = result;
    return result;
  } catch (err) {
    const currentReleaseUrl = `https://github.com/${GITHUB_REPO}/releases/tag/v${APP_VERSION}`;
    return {
      status: 'offline',
      currentVersion: APP_VERSION,
      latestVersion: '',
      releaseUrl: currentReleaseUrl,
      currentReleaseUrl,
      targetReleaseUrl: currentReleaseUrl,
      latestHighlights: [],
      currentHighlights: RELEASE_HIGHLIGHTS[APP_VERSION] || null,
      error: err.message,
      checkedAt: now
    };
  }
}

function runExecFile(cmd, args, timeoutMs = 45000) {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { timeout: timeoutMs, windowsHide: true }, (err, stdout, stderr) => {
      if (err) reject(new Error(stderr?.trim() || err.message));
      else resolve({ stdout, stderr });
    });
  });
}

async function extractZipNative(zipFile, destDir) {
  // Pure Node.js ZIP extraction with strict Zip-Slip, symlink, and uncompressed-size guards
  const buf = fs.readFileSync(zipFile);
  if (buf.length < 22 || buf.length > 60 * 1024 * 1024) {
    throw new Error('Invalid update ZIP size');
  }
  const minEocd = Math.max(0, buf.length - 65557);
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= minEocd; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocdOffset = i; break; }
  }
  if (eocdOffset < 0) throw new Error('Invalid ZIP archive (missing EOCD)');
  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  if (totalEntries > 2500) throw new Error('Update ZIP contains too many entries');
  fs.mkdirSync(destDir, { recursive: true });
  const resolvedDest = path.resolve(destDir);
  let pos = cdOffset;
  let totalBytes = 0;
  const MAX_UPDATE_BYTES = 180 * 1024 * 1024;
  for (let idx = 0; idx < totalEntries; idx++) {
    if (pos + 46 > buf.length || buf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error('Corrupted ZIP central directory');
    }
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const extAttrs = buf.readUInt32LE(pos + 38);
    const localOffset = buf.readUInt32LE(pos + 42);
    const name = buf.subarray(pos + 46, pos + 46 + nameLen).toString('utf8').replace(/\\/g, '/');
    pos += 46 + nameLen + extraLen + commentLen;
    if (!name || name.endsWith('/')) continue;
    // Block Unix symlinks (0120000 in upper 16 bits of external attributes) and Zip-Slip paths
    if (((extAttrs >>> 16) & 0o170000) === 0o120000) {
      throw new Error(`Blocked symlink entry in update ZIP: ${name}`);
    }
    if (name.startsWith('/') || name.includes('..') || /^[a-zA-Z]:/.test(name) || name.includes('\0')) {
      throw new Error(`Blocked unsafe ZIP entry path: ${name}`);
    }
    if (localOffset + 30 > buf.length || buf.readUInt32LE(localOffset) !== 0x04034b50) {
      throw new Error(`Corrupted local header for ${name}`);
    }
    const lNameLen = buf.readUInt16LE(localOffset + 26);
    const lExtraLen = buf.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + lNameLen + lExtraLen;
    const dataEnd = dataStart + compSize;
    if (dataEnd > buf.length) throw new Error(`Truncated ZIP entry: ${name}`);
    const compSlice = buf.subarray(dataStart, dataEnd);
    const budget = MAX_UPDATE_BYTES - totalBytes;
    if (budget <= 0) throw new Error('Update ZIP uncompressed size exceeds safety cap');
    let data;
    if (method === 0) {
      if (compSlice.length > budget) throw new Error('Update ZIP entry exceeds budget');
      data = Buffer.from(compSlice);
    } else if (method === 8) {
      data = zlib.inflateRawSync(compSlice, { maxOutputLength: budget + 1 });
    } else {
      throw new Error(`Unsupported ZIP compression method (${method})`);
    }
    totalBytes += data.length;
    if (totalBytes > MAX_UPDATE_BYTES) throw new Error('Update ZIP uncompressed size exceeds safety cap');
    const outPath = path.resolve(resolvedDest, name);
    if (!isPathInside(resolvedDest, outPath)) {
      throw new Error(`Zip-Slip path blocked: ${name}`);
    }
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, data);
  }
}

function hasServerEntry(dir) {
  return (
    fs.existsSync(path.join(dir, 'app', 'server', 'server.mjs')) ||
    fs.existsSync(path.join(dir, 'server.mjs'))
  );
}

function findExtractedAppRoot(dir) {
  if (hasServerEntry(dir)) return dir;
  const entries = fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory());
  for (const d of entries) {
    const sub = path.join(dir, d.name);
    if (hasServerEntry(sub)) return sub;
  }
  return null;
}

const LEGACY_FLAT_FILES = [
  'server.mjs', 'tournaments.mjs', 'assets.mjs', 'flags-manager.mjs', 'sfx-manager.mjs',
  'export-png.mjs', 'flags-world-index.json',
  'index.html', 'panel.html', 'vs.html', 'brackets.html', 'results.html', 'audio.html',
  'panel.css', 'game-scorebars.css', 'top8-unified.css',
  'flags.js', 'custom-fonts.js', 'audio-engine.js', 'top8-engine.js', 'brackets-engine.js', 'res-card-engine.js',
  'panel-app.js', 'panel-presets.js', 'panel-audio.js', 'panel-sessions.js', 'i18n.js', 'qr.js',
  'game-presets.js', 'preset-art.js', 'sf6-themes.js', 'vs-designs.js', 'brackets-designs.js', 'results-designs.js',
  'assets/2xko-gameplay-ref.jpg', 'assets/avatar-gameplay-ref.jpg', 'assets/ffcotw-gameplay-ref.jpg',
  'assets/mk1-gameplay-ref.jpg', 'assets/sf6-gameplay-ref.jpg', 'assets/ssbu-gameplay-ref.png', 'assets/t8-gameplay-ref.jpg',
  'assets/pbrd-kazuya-glove-p1-mask.png', 'assets/pbrd-kazuya-glove-p1-shade.png',
  'assets/pbrd-kazuya-glove-p2-mask.png', 'assets/pbrd-kazuya-glove-p2-shade.png',
  'assets/pbrd-kazuya-studs-p1.png', 'assets/pbrd-kazuya-studs-p2.png'
];

export async function applySafeUpdateFromZip(zipFile, targetDir = ROOT_DIR) {
  const resolvedTarget = path.resolve(targetDir);
  const workDir = path.join(os.tmpdir(), `fgc-scorebars-extract-${Date.now()}`);
  const rollbackDir = path.join(os.tmpdir(), `fgc-scorebars-rollback-${Date.now()}`);
  const backedUp = [];
  const createdNew = [];
  try {
    await extractZipNative(zipFile, workDir);
    const appRoot = findExtractedAppRoot(workDir);
    if (!appRoot) {
      throw new Error('Downloaded archive is missing app/server/server.mjs — update aborted safely');
    }
    const ALLOWED_ROOT_FILE = /^([a-zA-Z0-9._-]+\.(html|js|mjs|bat|css|md|json)|LICENSE)$/i;
    const BLOCKED_ROOT_FILE = /^(\.env|package-lock\.json)/i;
    const ALLOWED_APP_FILE = /^[a-zA-Z0-9._-]+\.(html|js|mjs|css|json|png|jpe?g|webp|svg|gif)$/i;
    const ALLOWED_ASSET_FILE = /^[a-zA-Z0-9._-]+\.(png|jpe?g|webp|svg|gif)$/i;

    let filesUpdated = 0;
    const safeWriteFile = (srcPath, destRel) => {
      const normalized = path.normalize(destRel).replace(/^(\.\.[/\\])+/, '');
      if (/^[/\\]?(data|\.git|docs|Referencias)([/\\]|$)/i.test(normalized)) return;
      const dstPath = path.join(resolvedTarget, normalized);
      if (!isPathInside(resolvedTarget, dstPath)) return;
      if (fs.existsSync(dstPath)) {
        const bakPath = path.join(rollbackDir, normalized);
        fs.mkdirSync(path.dirname(bakPath), { recursive: true });
        fs.copyFileSync(dstPath, bakPath);
        backedUp.push({ dstPath, bakPath });
      } else {
        createdNew.push(dstPath);
      }
      writeFileAtomic(dstPath, fs.readFileSync(srcPath));
      filesUpdated++;
    };

    for (const ent of fs.readdirSync(appRoot, { withFileTypes: true })) {
      if (ent.isFile() && ALLOWED_ROOT_FILE.test(ent.name) && !BLOCKED_ROOT_FILE.test(ent.name)) {
        safeWriteFile(path.join(appRoot, ent.name), ent.name);
      }
    }
    const copyTreeRecursive = (srcDir, relBase, fileRegex) => {
      for (const ent of fs.readdirSync(srcDir, { withFileTypes: true })) {
        const srcChild = path.join(srcDir, ent.name);
        const relChild = path.join(relBase, ent.name);
        if (ent.isDirectory() && /^[a-zA-Z0-9._-]+$/.test(ent.name)) {
          copyTreeRecursive(srcChild, relChild, fileRegex);
        } else if (ent.isFile() && fileRegex.test(ent.name)) {
          safeWriteFile(srcChild, relChild);
        }
      }
    };
    const appSrc = path.join(appRoot, 'app');
    const usesStructuredApp = fs.existsSync(path.join(appRoot, 'app', 'server', 'server.mjs'));
    if (fs.existsSync(appSrc) && fs.statSync(appSrc).isDirectory()) {
      copyTreeRecursive(appSrc, 'app', ALLOWED_APP_FILE);
    }
    const assetsSrc = path.join(appRoot, 'assets');
    if (fs.existsSync(assetsSrc) && fs.statSync(assetsSrc).isDirectory()) {
      copyTreeRecursive(assetsSrc, 'assets', ALLOWED_ASSET_FILE);
    }
    if (filesUpdated === 0) {
      throw new Error('No valid app files found in release archive');
    }
    // If migrating from legacy flat layout to structured app/, clean up obsolete root duplicates safely
    if (usesStructuredApp) {
      for (const relOld of LEGACY_FLAT_FILES) {
        if (fs.existsSync(path.join(appRoot, relOld))) continue;
        const oldPath = path.resolve(resolvedTarget, relOld);
        if (oldPath.startsWith(resolvedTarget + path.sep) && fs.existsSync(oldPath)) {
          try { fs.unlinkSync(oldPath); } catch { }
        }
      }
    }
    return { filesUpdated };
  } catch (err) {
    // Automatic rollback if any file write failed mid-update
    for (const { dstPath, bakPath } of backedUp) {
      try { if (fs.existsSync(bakPath)) fs.copyFileSync(bakPath, dstPath); } catch { }
    }
    for (const newPath of createdNew) {
      try { if (fs.existsSync(newPath)) fs.unlinkSync(newPath); } catch { }
    }
    throw err;
  } finally {
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch { }
    try { fs.rmSync(rollbackDir, { recursive: true, force: true }); } catch { }
  }
}

async function applySafeUpdate(downloadUrl) {
  if (!isAllowedUpdateHost(downloadUrl)) {
    throw new Error('Refused update download from untrusted host');
  }
  const tmpDir = path.join(os.tmpdir(), `fgc-scorebars-dl-${Date.now()}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const zipPath = path.join(tmpDir, 'release.zip');
  try {
    const fetched = await safeFetchBuffer(downloadUrl, {
      isAllowedUrl: isAllowedUpdateHost,
      maxBytes: 50 * 1024 * 1024,
      timeoutMs: 45000,
      headers: { 'User-Agent': `FGC-Open-Scorebars/${APP_VERSION}` }
    });
    if (!fetched.ok || !fetched.buffer) {
      throw new Error(`Download failed (${fetched.error || `HTTP ${fetched.status}`})`);
    }
    const buf = fetched.buffer;
    if (buf.length < 1024 || buf.length > 50 * 1024 * 1024) {
      throw new Error('Unexpected archive size — update aborted');
    }
    fs.writeFileSync(zipPath, buf);
    return await applySafeUpdateFromZip(zipPath);
  } finally {
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { }
  }
}

const server = http.createServer(async (req, res) => {
  if (!isAllowedHostHeader(req.headers.host)) {
    return sendJson(res, 403, { error: 'Forbidden Host header' });
  }
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;

  // Same-origin preflight (no wildcard ACAO on /api/*)
  if (req.method === 'OPTIONS') {
    if (!isSameOriginHeader(req)) {
      res.writeHead(403);
      return res.end();
    }
    res.writeHead(204, {
      ...(req.headers.origin ? { 'Access-Control-Allow-Origin': req.headers.origin, 'Vary': 'Origin' } : {}),
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  // CSRF / Cross-Origin & Loopback Admin Boundary on /api/*
  if (pathname.startsWith('/api/')) {
    if ((req.method === 'POST' || req.method === 'PUT' || req.method === 'DELETE')) {
      if (!isSameOriginHeader(req)) {
        return sendJson(res, 403, { error: 'Cross-origin write blocked' });
      }
      const ct = String(req.headers['content-type'] || '').toLowerCase();
      if (ct && !ct.includes('application/json') && !ct.includes('application/octet-stream')) {
        return sendJson(res, 415, { error: 'Unsupported Content-Type' });
      }
    }
    if (LOOPBACK_ONLY_API_ROUTES.has(pathname)) {
      const clientIp = normalizeClientIp(req);
      if (clientIp !== '127.0.0.1' && clientIp !== 'local') {
        return sendJson(res, 403, { error: 'Host-only administrative endpoint (loopback required)' });
      }
    }
  }

  // --- SSE real-time stream (with live session metadata & 64-client cap!) ---
  if (pathname === '/api/events' && req.method === 'GET') {
    pruneDeadSessions();
    if (sseSessions.size >= MAX_SSE_CLIENTS) {
      return sendJson(res, 503, {
        error: 'SESSION_LIMIT_REACHED',
        message: `Local server reached the ${MAX_SSE_CLIENTS} simultaneous SSE session limit. Close unused tabs or remote sessions.`,
        activeClients: sseSessions.size,
        maxClients: MAX_SSE_CLIENTS
      });
    }
    req.socket?.setTimeout(0);
    req.socket?.setNoDelay(true);
    const rawClient = String(urlObj.searchParams.get('client') || '').trim().toLowerCase();
    const client = Object.prototype.hasOwnProperty.call(CLIENT_LABELS, rawClient) ? rawClient : 'other';
    const ua = String(req.headers['user-agent'] || '');
    const isObs = urlObj.searchParams.get('obs') === '1' || /\bOBS\b/i.test(ua);
    const ip = normalizeClientIp(req);
    const isLocal = ip === '127.0.0.1' || ip === 'local';
    const source = isObs
      ? (client === 'panel' ? 'obs-dock' : 'obs-source')
      : (isLocal ? 'local-browser' : 'lan-device');
    const sessionMeta = {
      id: `s${++sseSeqId}`,
      client,
      label: CLIENT_LABELS[client],
      source,
      isObs,
      isLocal,
      ip,
      browser: parseClientBrowser(ua, isObs),
      connectedAt: Date.now()
    };

    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no'
    });
    sseSessions.set(res, sessionMeta);
    res.write(`event: state\ndata: ${JSON.stringify(currentState)}\n\n`);
    res.write(`event: fonts\ndata: ${JSON.stringify(fontsDb)}\n\n`);
    res.write(`event: sfx\ndata: ${JSON.stringify(sfxMgr.listCustomSfx())}\n\n`);
    res.write(`event: custom-overlays\ndata: ${JSON.stringify(customOvMgr.list())}\n\n`);
    res.write(`event: sessions\ndata: ${JSON.stringify(getSessionsSnapshot())}\n\n`);
    if (client === 'panel') {
      res.write(`event: tournament\ndata: ${JSON.stringify(tournamentSyncStore)}\n\n`);
      res.write(`event: tournament-active\ndata: ${JSON.stringify(getTournamentActivePayload())}\n\n`);
      res.write(`event: players\ndata: ${JSON.stringify(playersDb)}\n\n`);
      res.write(`event: teambattle\ndata: ${JSON.stringify(tbMgr.getState())}\n\n`);
      res.write(`event: brackets-carousel-status\ndata: ${JSON.stringify(bracketsCarouselRuntime)}\n\n`);
      const hasLiveVs = Array.from(sseSessions.values()).some(s => s.client === 'vs');
      res.write(`event: vs-carousel-status\ndata: ${JSON.stringify({ ...vsCarouselRuntime, hasLiveOverlay: hasLiveVs })}\n\n`);
    }
    scheduleSessionsBroadcast();
    const cleanup = () => {
      if (sseSessions.delete(res)) scheduleSessionsBroadcast();
    };
    req.on('close', cleanup);
    res.on('close', cleanup);
    res.on('error', cleanup);
    return;
  }

  // --- API: Live SSE Sessions Diagnostics & Remote Session Disconnect (Phase 7) ---
  if (pathname === '/api/sessions' && req.method === 'GET') {
    return sendJson(res, 200, getSessionsSnapshot());
  }

  if (pathname === '/api/sessions/disconnect' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const targetId = String(body.id || '').trim();
      let closed = 0;
      if (body.action === 'prune') {
        pruneDeadSessions();
      } else if (targetId) {
        for (const [clientRes, meta] of sseSessions) {
          if (meta.id === targetId) {
            sseSessions.delete(clientRes);
            try { clientRes.end(); } catch { }
            closed++;
            break;
          }
        }
      }
      if (closed > 0) scheduleSessionsBroadcast();
      return sendJson(res, 200, { ok: true, closed, snapshot: getSessionsSnapshot() });
    } catch (err) {
      return sendBodyError(res, err);
    }
  }

  // --- API: State ---
  if (pathname === '/api/state') {
    if (req.method === 'GET') {
      return sendJson(res, 200, currentState);
    }
    if (req.method === 'POST') {
      try {
        const patch = await readBody(req, 4 * 1024 * 1024);
        const prevState = currentState;
        currentState = deepMergeState(currentState, patch);

        // Cross-workspace sync guard (Scorebar/Dock <-> VS Splash):
        // When a player changes to a different competitor (and it's not a P1<->P2 swap or explicit custom image),
        // clear stale per-side custom 1v1 artwork so old fighter art never leaks onto the new match.
        const normPName = (n) => String(n || '').trim().toLowerCase();
        const prevP1N = normPName(prevState.p1?.name);
        const prevP2N = normPName(prevState.p2?.name);
        const nextP1N = normPName(currentState.p1?.name);
        const nextP2N = normPName(currentState.p2?.name);
        const isSwapEdit = Boolean(prevP1N && prevP2N && nextP1N === prevP2N && nextP2N === prevP1N);
        let serverAutoEnriched = false;
        if (!isSwapEdit && currentState.vs) {
          if (patch?.p1?.name !== undefined && prevP1N && nextP1N && nextP1N !== prevP1N && patch?.vs?.p1CustomImage === undefined && currentState.vs.p1CustomImage) {
            currentState.vs = { ...currentState.vs, p1CustomImage: '' };
            serverAutoEnriched = true;
          }
          if (patch?.p2?.name !== undefined && prevP2N && nextP2N && nextP2N !== prevP2N && patch?.vs?.p2CustomImage === undefined && currentState.vs.p2CustomImage) {
            currentState.vs = { ...currentState.vs, p2CustomImage: '' };
            serverAutoEnriched = true;
          }
        }
        // Keep VS Splash / History matchHistory live-synced on server whenever players, activeMatch, or VS source change (works even from OBS Dock with Panel closed!)
        const matchPlayersChanged = (nextP1N !== prevP1N)
          || (nextP2N !== prevP2N)
          || (patch?.vs?.source !== undefined && patch.vs.source !== prevState.vs?.source)
          || (patch?.vs?.viewMode !== undefined && patch.vs.viewMode !== prevState.vs?.viewMode)
          || (patch?.activeMatch?.setId !== undefined && String(patch.activeMatch.setId) !== String(prevState.activeMatch?.setId || ''));
        if (matchPlayersChanged) {
          const activeSnap = getActiveVsCompetitiveSnap();
          if (activeSnap && refreshVsMatchHistoryOnSync(activeSnap, { silent: true })) {
            serverAutoEnriched = true;
          }
        }
        if (serverAutoEnriched) {
          // Ensure the caller also receives server-enriched fields cleanly
          currentState._cid = '';
          currentState._seq = 0;
        }

        // Real-time bidirectional sync with Team Battle when active on Scorebar or VS Splash
        let tbTouched = false;
        if (currentState.scorebarMode === 'team-battle') {
          const cmPatch = {};
          if (patch?.p1?.score !== undefined && Number(currentState.p1?.score || 0) !== Number(prevState.p1?.score || 0)) {
            cmPatch.scoreA = Number(currentState.p1?.score || 0);
          }
          if (patch?.p2?.score !== undefined && Number(currentState.p2?.score || 0) !== Number(prevState.p2?.score || 0)) {
            cmPatch.scoreB = Number(currentState.p2?.score || 0);
          }
          if (patch?.round !== undefined && String(currentState.round || '') !== String(prevState.round || '')) {
            cmPatch.roundLabel = String(currentState.round || '');
          }
          if (patch?.format !== undefined && String(currentState.format || '') !== String(prevState.format || '')) {
            cmPatch.format = String(currentState.format || '');
          }
          if (Object.keys(cmPatch).length > 0) {
            tbMgr.updateConfig({ currentMatch: { ...cmPatch, state: 'live' } });
            tbTouched = true;
          }
          if (tbTouched || !currentState.teamBattleLive?.scorebar) {
            const snap = tbMgr.buildLiveOverlaySnapshot();
            const now = Date.now();
            currentState.teamBattleLive = {
              ...(currentState.teamBattleLive || {}),
              scorebar: snap,
              vs: snap,
              scorebarPublishedAt: now,
              vsPublishedAt: now
            };
          }
        }
        if (currentState.vs?.viewMode === 'team-battle' && (patch?.vs?.viewMode === 'team-battle' || !currentState.teamBattleLive?.vs)) {
          const snap = tbMgr.buildLiveOverlaySnapshot();
          const now = Date.now();
          currentState.teamBattleLive = {
            ...(currentState.teamBattleLive || {}),
            vs: snap,
            vsPublishedAt: now
          };
        }

        scheduleStatePersist();
        broadcastState();
        if (tbTouched) broadcastTeamBattle();
        const audioEvents = sfxMgr.detectAudioEvents(prevState, currentState, patch);
        for (const aev of audioEvents) broadcastAudio(aev);
        return sendJson(res, 200, currentState);
      } catch (err) {
        return sendBodyError(res, err);
      }
    }
  }

  // --- API: Brackets Presentation / Carousel Live Controls (play/pause/toggle/next/prev/jump — zero Layer 1 touch) ---
  if (pathname === '/api/brackets/carousel/control' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const rawAction = String(body.action || '').trim().toLowerCase();
      const validActions = new Set(['play', 'pause', 'toggle', 'next', 'prev', 'jump']);
      if (!validActions.has(rawAction)) {
        return sendJson(res, 400, { error: 'Invalid carousel action. Use play, pause, toggle, next, prev, or jump.' });
      }
      const curCar = normalizeBracketsCarousel(currentState.bracketsCarousel);
      let stateChanged = false;

      if (rawAction === 'play') {
        const nextEnabled = body.enableIfOff === true ? true : curCar.enabled;
        if (curCar.paused !== false || curCar.enabled !== nextEnabled) {
          currentState = deepMergeState(currentState, {
            bracketsCarousel: { enabled: nextEnabled, paused: false }
          });
          stateChanged = true;
        }
      } else if (rawAction === 'pause') {
        if (curCar.paused !== true) {
          currentState = deepMergeState(currentState, {
            bracketsCarousel: { paused: true }
          });
          stateChanged = true;
        }
      } else if (rawAction === 'toggle') {
        if (!curCar.enabled) {
          currentState = deepMergeState(currentState, {
            bracketsCarousel: { enabled: true, paused: false }
          });
        } else {
          currentState = deepMergeState(currentState, {
            bracketsCarousel: { paused: !curCar.paused }
          });
        }
        stateChanged = true;
      }

      if (stateChanged) {
        currentState._cid = '';
        currentState._seq = 0;
        scheduleStatePersist();
        broadcastState();
      }

      const resolvedAction = rawAction === 'toggle'
        ? (currentState.bracketsCarousel?.paused ? 'pause' : 'play')
        : rawAction;

      const cmd = {
        cmdId: ++bracketsCarouselCmdSeq,
        action: resolvedAction,
        slideId: body.slideId != null ? String(body.slideId).trim() : '',
        slideIndex: Number.isInteger(Number(body.slideIndex)) && body.slideIndex !== '' && body.slideIndex != null
          ? Number(body.slideIndex)
          : null,
        poolId: body.poolId != null ? String(body.poolId).trim() : '',
        ts: Date.now()
      };
      broadcastBracketsCarouselCmd(cmd);
      return sendJson(res, 200, {
        ok: true,
        cmd,
        bracketsCarousel: currentState.bracketsCarousel
      });
    } catch (err) {
      return sendBodyError(res, err);
    }
  }

  // --- API: Brackets Carousel Ephemeral Runtime Status (RAM-only heartbeat from autonomous brackets.html) ---
  if (pathname === '/api/brackets/carousel/status') {
    if (req.method === 'GET') {
      const hasLiveOverlay = Array.from(sseSessions.values()).some(s => s.client === 'brackets');
      return sendJson(res, 200, { ok: true, status: { ...bracketsCarouselRuntime, hasLiveOverlay } });
    }
    if (req.method === 'POST') {
      try {
        const body = await readBody(req, 32 * 1024).catch(() => ({}));
        bracketsCarouselRuntime = {
          active: Boolean(body.active),
          enabled: Boolean(body.enabled),
          paused: Boolean(body.paused),
          fallbackEmpty: Boolean(body.fallbackEmpty),
          slideId: String(body.slideId || '').slice(0, 64),
          slideIndex: Number.isFinite(Number(body.slideIndex)) ? Number(body.slideIndex) : -1,
          totalSlides: Number.isFinite(Number(body.totalSlides)) ? Math.max(0, Number(body.totalSlides)) : 0,
          view: String(body.view || '').slice(0, 32),
          poolId: String(body.poolId || '').slice(0, 64),
          poolName: String(body.poolName || '').slice(0, 80),
          poolIndex: Number.isFinite(Number(body.poolIndex)) ? Number(body.poolIndex) : -1,
          totalPools: Number.isFinite(Number(body.totalPools)) ? Math.max(0, Number(body.totalPools)) : 0,
          waitingForScroll: Boolean(body.waitingForScroll),
          updatedAt: Date.now()
        };
        broadcastBracketsCarouselStatus();
        return sendJson(res, 200, { ok: true, status: bracketsCarouselRuntime });
      } catch (err) {
        return sendBodyError(res, err);
      }
    }
  }

  // --- API: VS Splash Presentation / Carousel Live Controls (play/pause/toggle/next/prev/jump — zero Layer 1 touch) ---
  if (pathname === '/api/vs/carousel/control' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const rawAction = String(body.action || '').trim().toLowerCase();
      const validActions = new Set(['play', 'pause', 'toggle', 'next', 'prev', 'jump']);
      if (!validActions.has(rawAction)) {
        return sendJson(res, 400, { error: 'Invalid carousel action. Use play, pause, toggle, next, prev, or jump.' });
      }
      const curCar = normalizeVsCarousel(currentState.vsCarousel);
      let stateChanged = false;

      if (rawAction === 'play') {
        const nextEnabled = body.enableIfOff === true ? true : curCar.enabled;
        if (curCar.paused !== false || curCar.enabled !== nextEnabled) {
          currentState = deepMergeState(currentState, {
            vsCarousel: { enabled: nextEnabled, paused: false }
          });
          stateChanged = true;
        }
      } else if (rawAction === 'pause') {
        if (curCar.paused !== true) {
          currentState = deepMergeState(currentState, {
            vsCarousel: { paused: true }
          });
          stateChanged = true;
        }
      } else if (rawAction === 'toggle') {
        if (!curCar.enabled) {
          currentState = deepMergeState(currentState, {
            vsCarousel: { enabled: true, paused: false }
          });
        } else {
          currentState = deepMergeState(currentState, {
            vsCarousel: { paused: !curCar.paused }
          });
        }
        stateChanged = true;
      }

      if (stateChanged) {
        currentState._cid = '';
        currentState._seq = 0;
        scheduleStatePersist();
        broadcastState();
      }

      const resolvedAction = rawAction === 'toggle'
        ? (currentState.vsCarousel?.paused ? 'pause' : 'play')
        : rawAction;

      const cmd = {
        cmdId: ++vsCarouselCmdSeq,
        action: resolvedAction,
        slideId: body.slideId != null ? String(body.slideId).trim() : '',
        slideIndex: Number.isInteger(Number(body.slideIndex)) && body.slideIndex !== '' && body.slideIndex != null
          ? Number(body.slideIndex)
          : null,
        ts: Date.now()
      };
      broadcastVsCarouselCmd(cmd);
      return sendJson(res, 200, {
        ok: true,
        cmd,
        vsCarousel: currentState.vsCarousel
      });
    } catch (err) {
      return sendBodyError(res, err);
    }
  }

  // --- API: VS Splash Carousel Ephemeral Runtime Status (RAM-only heartbeat from autonomous vs.html) ---
  if (pathname === '/api/vs/carousel/status') {
    if (req.method === 'GET') {
      const hasLiveOverlay = Array.from(sseSessions.values()).some(s => s.client === 'vs');
      return sendJson(res, 200, { ok: true, status: { ...vsCarouselRuntime, hasLiveOverlay } });
    }
    if (req.method === 'POST') {
      try {
        const body = await readBody(req, 32 * 1024).catch(() => ({}));
        vsCarouselRuntime = {
          active: Boolean(body.active),
          enabled: Boolean(body.enabled),
          paused: Boolean(body.paused),
          fallbackEmpty: Boolean(body.fallbackEmpty),
          slideId: String(body.slideId || '').slice(0, 64),
          slideIndex: Number.isFinite(Number(body.slideIndex)) ? Number(body.slideIndex) : -1,
          totalSlides: Number.isFinite(Number(body.totalSlides)) ? Math.max(0, Number(body.totalSlides)) : 0,
          view: String(body.view || '').slice(0, 32),
          waitingForScroll: Boolean(body.waitingForScroll),
          updatedAt: Date.now()
        };
        broadcastVsCarouselStatus();
        return sendJson(res, 200, { ok: true, status: vsCarouselRuntime });
      } catch (err) {
        return sendBodyError(res, err);
      }
    }
  }

  // --- API: Read-only cache-first Pool Detail lookup for autonomous Brackets Carousel ---
  if (pathname === '/api/brackets/pool-detail' && req.method === 'GET') {
    const poolId = String(urlObj.searchParams.get('poolId') || '').trim();
    if (!poolId) return sendJson(res, 400, { error: 'Missing poolId parameter' });
    const bk = currentState.brackets || {};
    const livePools = Array.isArray(bk.pools) ? bk.pools : [];
    const poolObj = livePools.find(p => String(p.id) === poolId) || null;
    const origin = String(bk.dataOrigin || '').toLowerCase();

    let treeData = null;
    let poolTitle = poolObj ? `${poolObj.name}${poolObj.subtitle ? ` — ${poolObj.subtitle}` : ''}` : '';

    if (String(bk.poolTreePoolId || '') === poolId && bk.poolTreeData) {
      treeData = bk.poolTreeData;
      poolTitle = bk.poolTreeTitle || poolTitle;
    }
    if (!treeData && tournamentSyncStore?.data?.pools?.treesByPoolId?.[poolId]) {
      const syncProv = String(tournamentSyncStore.data.provider || '').toLowerCase();
      if (!origin || origin === syncProv) {
        treeData = tournamentSyncStore.data.pools.treesByPoolId[poolId];
      }
    }
    if (!treeData && origin && tournamentSnapshots[origin]?.pools?.treesByPoolId?.[poolId]) {
      treeData = tournamentSnapshots[origin].pools.treesByPoolId[poolId];
    }
    if (!treeData && (origin === 'demo' || poolId.startsWith('pool-'))) {
      try {
        const demoGame = resolveDemoGameId(tournamentSnapshots.demo?.gameId || currentState.vs?.game || 'tekken8');
        const demoRes = getDemoPoolTreeData(demoGame, poolId);
        if (demoRes?.poolTreeData) {
          treeData = demoRes.poolTreeData;
          poolTitle = demoRes.poolTreeTitle || poolTitle;
        }
      } catch { }
    }
    return sendJson(res, 200, {
      ok: true,
      poolId,
      poolTreeTitle: poolTitle,
      poolTreeData: treeData,
      pool: poolObj
    });
  }

  // --- API: Reset to defaults ---
  if (pathname === '/api/reset' && req.method === 'POST') {
    currentState = migrateState({ ...structuredClone(DEFAULT_STATE), updatedAt: Date.now() });
    writeJsonAtomic(STATE_FILE, currentState, { keepBackup: true });
    broadcastState();
    return sendJson(res, 200, currentState);
  }

  // --- API: Players DB ---
  if (pathname === '/api/players') {
    if (req.method === 'GET') {
      return sendJson(res, 200, playersDb);
    }
    if (req.method === 'POST') {
      try {
        const body = await readBody(req);
        if (body.action === 'delete' && body.name) {
          playersDb = playersDb.filter(
            p => p.name.toLowerCase() !== String(body.name).toLowerCase()
          );
        } else if (body.name && String(body.name).trim()) {
          const entry = {
            name: String(body.name).trim(),
            sponsor: String(body.sponsor || '').trim(),
            flag: String(body.flag || '').trim().toUpperCase(),
            region: String(body.region || '').trim().toUpperCase(),
            character: String(body.character || '').trim(),
            pronouns: String(body.pronouns || '').trim(),
            handle: String(body.handle || '').trim(),
            seed: cleanSeedNum(body.seed) ? String(cleanSeedNum(body.seed)) : '',
            avatar: String(body.avatar || '').trim()
          };
          const idx = playersDb.findIndex(
            p => p.name.toLowerCase() === entry.name.toLowerCase()
          );
          if (idx >= 0) playersDb[idx] = entry;
          else playersDb.unshift(entry);
          playersDb = playersDb.slice(0, 400);
        }
        writeJsonAtomic(PLAYERS_FILE, playersDb);
        broadcastPlayers();
        return sendJson(res, 200, playersDb);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }
  }

  // --- API: Custom Style Presets (Universal: Scorebar | VS Splash | Brackets | Results | Tournament Bundle Packs) ---
  if (pathname === '/api/presets') {
    if (req.method === 'GET') {
      return sendJson(res, 200, presetsDb);
    }
    if (req.method === 'POST') {
      try {
        const body = await readBody(req, 2.5 * 1024 * 1024);
        const VALID_SCOPES = new Set(['scorebar', 'vs', 'brackets', 'results', 'team-battle', 'bundle']);
        const stripUnsafeKeys = (val, depth = 0) => {
          if (depth > 14 || val === null || typeof val !== 'object') return val;
          if (Array.isArray(val)) return val.map(v => stripUnsafeKeys(v, depth + 1));
          const out = {};
          for (const [k, v] of Object.entries(val)) {
            if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
            out[k] = stripUnsafeKeys(v, depth + 1);
          }
          return out;
        };
        const normalizeMeta = (rawMeta, scope, name) => {
          const m = (rawMeta && typeof rawMeta === 'object') ? rawMeta : {};
          const author = String(m.author || '').trim().slice(0, 36);
          const game = String(m.game || '').trim().slice(0, 24);
          const appVersion = String(m.appVersion || m.version || APP_VERSION).trim().slice(0, 20);
          const exportedAt = String(m.exportedAt || m.date || '').trim().slice(0, 40);
          return {
            name,
            author,
            type: scope,
            game,
            appVersion,
            exportedAt: exportedAt || new Date().toISOString()
          };
        };
        const makeUniquePresetName = (scope, desiredName) => {
          const baseName = String(desiredName || 'Preset').trim().slice(0, 48) || 'Preset';
          const exists = (cand) => presetsDb.some(p => (p.scope || 'scorebar') === scope && String(p.name || '').toLowerCase() === cand.toLowerCase());
          if (!exists(baseName)) return { name: baseName, renamed: false };
          for (let n = 2; n < 500; n++) {
            const suffix = ` (${n})`;
            const cand = `${baseName.slice(0, 48 - suffix.length)}${suffix}`;
            if (!exists(cand)) return { name: cand, renamed: true };
          }
          return { name: `${baseName.slice(0, 40)}-${Date.now().toString(36).slice(-4)}`, renamed: true };
        };
        const validateImportItem = (raw) => {
          if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
            return { ok: false, error: 'Preset entry must be a JSON object.' };
          }
          const unwrapped = (raw.preset && typeof raw.preset === 'object' && !Array.isArray(raw.preset))
            ? { ...raw.preset, meta: { ...(raw.meta || {}), ...(raw.preset.meta || {}) } }
            : raw;
          let scope = unwrapped.scope || unwrapped.meta?.type || '';
          if (!VALID_SCOPES.has(scope)) {
            if (unwrapped.modules && typeof unwrapped.modules === 'object') scope = 'bundle';
            else if (unwrapped.teamBattleStyle && typeof unwrapped.teamBattleStyle === 'object') scope = 'team-battle';
            else if (unwrapped.vs && typeof unwrapped.vs === 'object' && !unwrapped.style) scope = 'vs';
            else if (unwrapped.brackets && typeof unwrapped.brackets === 'object' && !unwrapped.style) scope = 'brackets';
            else if (unwrapped.results && typeof unwrapped.results === 'object' && !unwrapped.style) scope = 'results';
            else if (unwrapped.theme || unwrapped.style || unwrapped.tweaks) scope = 'scorebar';
          }
          if (!VALID_SCOPES.has(scope)) {
            return { ok: false, error: 'Unrecognized preset type/scope.' };
          }
          if (scope === 'scorebar' && !unwrapped.theme && !(unwrapped.style && typeof unwrapped.style === 'object') && !(unwrapped.tweaks && typeof unwrapped.tweaks === 'object')) {
            return { ok: false, error: 'Scorebar preset is missing theme/style/tweaks data.' };
          }
          if (scope === 'vs' && !(unwrapped.vs && typeof unwrapped.vs === 'object')) {
            return { ok: false, error: 'VS preset is missing vs configuration object.' };
          }
          if (scope === 'brackets' && !(unwrapped.brackets && typeof unwrapped.brackets === 'object')) {
            return { ok: false, error: 'Brackets preset is missing brackets configuration object.' };
          }
          if (scope === 'results' && !(unwrapped.results && typeof unwrapped.results === 'object')) {
            return { ok: false, error: 'Results preset is missing results configuration object.' };
          }
          if (scope === 'team-battle' && !(unwrapped.teamBattleStyle && typeof unwrapped.teamBattleStyle === 'object')) {
            return { ok: false, error: 'Team Battle preset is missing teamBattleStyle object.' };
          }
          if (scope === 'bundle' && (!(unwrapped.modules && typeof unwrapped.modules === 'object') || !Object.keys(unwrapped.modules).length)) {
            return { ok: false, error: 'Tournament Pack bundle has no modules.' };
          }
          return { ok: true, item: stripUnsafeKeys({ ...unwrapped, scope }) };
        };
        const normalizePreset = (item, opts = {}) => {
          const scope = VALID_SCOPES.has(item.scope) ? item.scope : 'scorebar';
          const rawName = String(item.name || item.meta?.name || '').trim().slice(0, 48);
          if (!rawName) return null;
          let finalName = rawName;
          let renamed = false;
          if (opts.dedupeName) {
            const u = makeUniquePresetName(scope, rawName);
            finalName = u.name;
            renamed = u.renamed;
          }
          const cleanId = opts.forceNewId
            ? `preset-${scope}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
            : (item.id || `preset-${scope}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`);
          const base = {
            id: cleanId,
            scope,
            name: finalName,
            savedAt: Date.now(),
            meta: normalizeMeta(item.meta, scope, finalName),
            ...(renamed ? { _renamedFrom: rawName } : {})
          };
          if (scope === 'scorebar') {
            return {
              ...base,
              theme: item.theme || currentState.theme,
              tweaks: { ...DEFAULT_STATE.tweaks, ...(item.tweaks || {}) },
              style: { ...DEFAULT_STYLE, ...(item.style || {}) },
              layoutPos: { ...DEFAULT_STATE.layoutPos, ...(item.layoutPos || {}) },
              eventBarLayout: (item.eventBarLayout && typeof item.eventBarLayout === 'object') ? item.eventBarLayout : null,
              commentatorsLayout: (item.commentatorsLayout && typeof item.commentatorsLayout === 'object') ? item.commentatorsLayout : null
            };
          }
          if (scope === 'vs') {
            return {
              ...base,
              viewMode: item.viewMode === 'matchup-2x2' ? 'matchup-2x2' : '1v1',
              vs: (item.vs && typeof item.vs === 'object') ? item.vs : {}
            };
          }
          if (scope === 'brackets') {
            return {
              ...base,
              mode: item.mode || item.brackets?.mode || 'top8-de',
              brackets: (item.brackets && typeof item.brackets === 'object') ? item.brackets : {}
            };
          }
          if (scope === 'results') {
            return {
              ...base,
              aspect: item.aspect || item.results?.aspect || '16:9',
              results: (item.results && typeof item.results === 'object') ? item.results : {}
            };
          }
          if (scope === 'team-battle') {
            return {
              ...base,
              design: item.design || item.teamBattleStyle?.design || 'tb-national-showdown',
              teamBattleStyle: (item.teamBattleStyle && typeof item.teamBattleStyle === 'object') ? item.teamBattleStyle : {}
            };
          }
          // scope === 'bundle' (Combined Tournament Broadcast Pack)
          return {
            ...base,
            notes: String(item.notes || '').trim().slice(0, 120),
            modules: (item.modules && typeof item.modules === 'object') ? item.modules : {}
          };
        };

        if (body.action === 'delete' && body.id) {
          presetsDb = presetsDb.filter(p => p.id !== body.id);
        } else if (body.action === 'import') {
          const rawItems = Array.isArray(body.presets) ? body.presets : (body.preset ? [body.preset] : []);
          if (!rawItems.length) {
            return sendJson(res, 400, { error: 'No preset entries found in imported file.' });
          }
          const importedSummary = [];
          const errors = [];
          for (const raw of rawItems.slice(0, 50)) {
            const check = validateImportItem(raw);
            if (!check.ok) { errors.push(check.error); continue; }
            const entry = normalizePreset(check.item, { dedupeName: true, forceNewId: true });
            if (!entry) { errors.push('Imported preset is missing a valid name.'); continue; }
            const renamedFrom = entry._renamedFrom || null;
            delete entry._renamedFrom;
            presetsDb.unshift(entry);
            importedSummary.push({ id: entry.id, name: entry.name, scope: entry.scope, renamedFrom });
          }
          if (!importedSummary.length) {
            return sendJson(res, 400, { error: errors[0] || 'Invalid or incompatible preset file.' });
          }
          presetsDb = presetsDb.slice(0, 200);
          writeJsonAtomic(PRESETS_FILE, presetsDb);
          return sendJson(res, 200, { ok: true, imported: importedSummary, warnings: errors, presets: presetsDb });
        } else if (body.name && String(body.name).trim()) {
          const entry = normalizePreset(stripUnsafeKeys(body));
          if (entry) {
            const idx = presetsDb.findIndex(p => p.id === entry.id || ((p.scope || 'scorebar') === entry.scope && p.name.toLowerCase() === entry.name.toLowerCase()));
            if (idx >= 0) presetsDb[idx] = entry;
            else presetsDb.unshift(entry);
            presetsDb = presetsDb.slice(0, 200);
          }
        }
        writeJsonAtomic(PRESETS_FILE, presetsDb);
        return sendJson(res, 200, presetsDb);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }
  }

  // --- API: Tournament Integrations Config (NEVER sends any token characters or hints to the browser!) ---
  if (pathname === '/api/integrations') {
    if (req.method === 'GET') {
      return sendJson(res, 200, {
        provider: integrationsCfg.provider || 'startgg',
        startggUrl: integrationsCfg.startggUrl || '',
        hasStartggToken: Boolean(getAuthToken('startgg')),
        challongeUrl: integrationsCfg.challongeUrl || '',
        hasChallongeKey: Boolean(getAuthToken('challonge')),
        parryggUrl: integrationsCfg.parryggUrl || '',
        hasParryggKey: Boolean(getAuthToken('parrygg')),
        persistTokens: Boolean(integrationsCfg.persistTokens),
        autoSync: integrationsCfg.autoSync !== false
      });
    }
    if (req.method === 'POST') {
      try {
        const body = await readBody(req);
        if (body.action === 'clear') {
          const target = body.provider || 'all';
          if (target === 'all' || target === 'startgg') {
            sessionTokens.startgg = '';
            integrationsCfg.startggToken = '';
          }
          if (target === 'all' || target === 'challonge') {
            sessionTokens.challonge = '';
            integrationsCfg.challongeKey = '';
          }
          if (target === 'all' || target === 'parrygg') {
            sessionTokens.parrygg = '';
            integrationsCfg.parryggKey = '';
          }
          saveIntegrationsSafe();
          return sendJson(res, 200, {
            ok: true,
            hasStartggToken: Boolean(getAuthToken('startgg')),
            hasChallongeKey: Boolean(getAuthToken('challonge')),
            hasParryggKey: Boolean(getAuthToken('parrygg')),
            persistTokens: Boolean(integrationsCfg.persistTokens)
          });
        }
        if (body.provider) integrationsCfg.provider = body.provider;
        if (body.persistTokens !== undefined) integrationsCfg.persistTokens = Boolean(body.persistTokens);
        if (body.autoSync !== undefined) integrationsCfg.autoSync = Boolean(body.autoSync);
        if (body.startggUrl !== undefined) integrationsCfg.startggUrl = String(body.startggUrl).trim();
        if (body.startggToken !== undefined && body.startggToken !== '__KEEP__') {
          sessionTokens.startgg = String(body.startggToken).trim();
        }
        if (body.challongeUrl !== undefined) integrationsCfg.challongeUrl = String(body.challongeUrl).trim();
        if (body.challongeKey !== undefined && body.challongeKey !== '__KEEP__') {
          sessionTokens.challonge = String(body.challongeKey).trim();
        }
        if (body.parryggUrl !== undefined) integrationsCfg.parryggUrl = String(body.parryggUrl).trim();
        if (body.parryggKey !== undefined && body.parryggKey !== '__KEEP__') {
          sessionTokens.parrygg = String(body.parryggKey).trim();
        }
        saveIntegrationsSafe();
        return sendJson(res, 200, {
          ok: true,
          hasStartggToken: Boolean(getAuthToken('startgg')),
          hasChallongeKey: Boolean(getAuthToken('challonge')),
          hasParryggKey: Boolean(getAuthToken('parrygg')),
          persistTokens: Boolean(integrationsCfg.persistTokens),
          autoSync: integrationsCfg.autoSync !== false
        });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }
  }

  // Helper: cache a tournament's remote logo locally into data/branding/ (zero CORS, works offline!)
  async function attachCachedTournamentLogo(snapshot) {
    if (!snapshot?.tournament) return snapshot;
    const rawLogo = String(snapshot.tournament.logoUrl || '').trim();
    if (!rawLogo) {
      snapshot.tournament.cachedLogoUrl = '';
      return snapshot;
    }
    try {
      const cached = await assets.cacheRemoteBrandingLogo(rawLogo, snapshot.tournament.slug || snapshot.tournament.name);
      if (cached?.url) snapshot.tournament.cachedLogoUrl = cached.url;
    } catch { }
    return snapshot;
  }

  // Helper: fill missing (or mismatched) characters with distinct random fighters from the active game roster
  async function autoFillMissingChars(playerObjs = [], gameId = 'tekken8', { replaceInvalid = false } = {}) {
    const g = String(gameId || currentState.vs?.game || currentState.results?.game || 'tekken8').trim() || 'tekken8';
    let rosterNames = [];
    try {
      const r = await assets.getRoster(g, 'full');
      if (Array.isArray(r?.characters) && r.characters.length) {
        const verified = r.characters.filter(c => c.cached || c.hasAsset !== false).map(c => c.name).filter(Boolean);
        rosterNames = verified.length ? verified : r.characters.map(c => c.name).filter(Boolean);
      }
    } catch { }
    if (!rosterNames.length) {
      rosterNames = DEMO_GAME_CONFIGS[resolveDemoGameId(g)]?.chars || DEMO_GAME_CONFIGS.tekken8.chars;
    }
    if (!rosterNames.length) return 0;

    const normName = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const validSet = new Set(rosterNames.map(normName));
    const isValid = (ch) => {
      const q = normName(ch);
      if (!q) return false;
      if (validSet.has(q)) return true;
      for (const vn of validSet) {
        if (vn.includes(q) || q.includes(vn)) return true;
      }
      return false;
    };

    // Keep track of already-used characters and consistent player->character mapping across rounds
    const playerCharMap = new Map();
    const usedChars = new Set();
    for (const pl of playerObjs) {
      if (!pl || !pl.name || pl.name === 'TBD') continue;
      const pk = pl.name.toLowerCase();
      if (pl.character && (!replaceInvalid || isValid(pl.character))) {
        if (!playerCharMap.has(pk)) playerCharMap.set(pk, pl.character);
        usedChars.add(normName(pl.character));
      }
    }

    // Fisher-Yates shuffle of available fighters so every sync feels fresh & distinct
    const pool = [...rosterNames];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    let cursor = 0;
    const nextChar = () => {
      for (let tries = 0; tries < pool.length; tries++) {
        const cand = pool[(cursor++) % pool.length];
        if (!usedChars.has(normName(cand))) {
          usedChars.add(normName(cand));
          return cand;
        }
      }
      return pool[(cursor++) % pool.length];
    };

    let assigned = 0;
    for (const pl of playerObjs) {
      if (!pl || !pl.name || pl.name === 'TBD') continue;
      const needs = !pl.character || (replaceInvalid && !isValid(pl.character));
      if (!needs) continue;
      const pk = pl.name.toLowerCase();
      let chosen = playerCharMap.get(pk);
      if (!chosen) {
        chosen = nextChar();
        playerCharMap.set(pk, chosen);
      }
      pl.character = chosen;
      pl.autoAssignedChar = true;
      assigned++;
    }
    return assigned;
  }

  // --- API: Tournament Multi-Provider Status, Active Lock & Clean Disconnect ---
  if (pathname === '/api/tournament/status' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, ...summarizeTournamentStatus() });
  }

  if (pathname === '/api/tournament/set-active' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const prov = String(body.provider || '').trim().toLowerCase();
      if (!['startgg', 'challonge', 'parrygg', 'demo'].includes(prov)) {
        return sendJson(res, 400, { error: 'Invalid provider' });
      }
      if (!tournamentSnapshots[prov]) {
        return sendJson(res, 404, { error: `No ${prov.toUpperCase()} tournament is currently loaded.` });
      }
      activeTournamentProvider = prov;
      integrationsCfg.provider = prov;
      broadcastTournamentActive();
      return sendJson(res, 200, { ok: true, snapshot: tournamentSnapshots[prov], ...summarizeTournamentStatus() });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/tournament/clear' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const prov = String(body.provider || activeTournamentProvider || 'all').trim().toLowerCase();
      const clearUrl = body.clearUrl !== false;
      const resetLiveData = Boolean(body.resetLiveData);
      const targets = prov === 'all' ? ['startgg', 'challonge', 'parrygg', 'demo'] : ([prov].filter(p => ['startgg', 'challonge', 'parrygg', 'demo'].includes(p)));
      if (!targets.length) return sendJson(res, 400, { error: `Invalid provider: ${prov}` });

      // Invalidate any in-flight sync so slow network replies can NEVER resurrect a cleared tournament!
      syncGeneration++;
      activeStartggSyncPromise = null;
      clearSeedCache();

      let storeCleared = false;
      for (const p of targets) {
        tournamentSnapshots[p] = null;
        if (clearUrl) {
          if (p === 'startgg') integrationsCfg.startggUrl = '';
          if (p === 'challonge') integrationsCfg.challongeUrl = '';
          if (p === 'parrygg') integrationsCfg.parryggUrl = '';
        }
        if (prov === 'all' || tournamentSyncStore?.syncMeta?.provider === p || tournamentSyncStore?.data?.provider === p) {
          tournamentSyncStore = structuredClone(DEFAULT_TOURNAMENT_SYNC_STORE);
          storeCleared = true;
        }
      }
      if (storeCleared) {
        saveTournamentSyncStore();
        broadcastTournamentSync();
      }
      if (clearUrl) saveIntegrationsSafe();

      if (!activeTournamentProvider || targets.includes(activeTournamentProvider)) {
        activeTournamentProvider = ['startgg', 'challonge', 'parrygg', 'demo'].find(p => Boolean(tournamentSnapshots[p])) || null;
      }
      broadcastTournamentActive();

      if (resetLiveData) {
        const cleanPatch = buildCleanTournamentStateReset(currentState);
        currentState = deepMergeState(currentState, cleanPatch);
        currentState._cid = '';
        currentState._seq = 0;
        currentState.lastEvent = { type: 'tournament-clear', side: null, ts: Date.now() };
        scheduleStatePersist();
        broadcastState();
      }

      return sendJson(res, 200, {
        ok: true,
        cleared: prov,
        resetLiveData,
        tournamentSync: tournamentSyncStore,
        state: currentState,
        ...summarizeTournamentStatus()
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Centralized Tournament Sync Store (Start.gg & Challonge — Strictly isolated from data/state.json & OBS!) ---
  const enrichTournamentDetectedGame = (snap) => {
    if (!snap || typeof snap !== 'object') return null;
    const events = Array.isArray(snap.events) ? snap.events : [];
    for (const ev of events) {
      if (!ev || typeof ev !== 'object') continue;
      ev.detectedGame = assets.resolveGameFromTournament({
        gameId: ev.gameId || '',
        gameName: ev.game || '',
        eventName: ev.name || '',
        videogameId: ev.videogameId || ''
      });
    }
    const selEv = events.find(e => String(e.id) === String(snap.selectedEventId || '')) || null;
    const detected = assets.resolveGameFromTournament({
      gameId: snap.gameId || snap.demoGame || selEv?.gameId || '',
      gameName: snap.gameName || selEv?.game || '',
      eventName: snap.selectedEventName || selEv?.name || '',
      videogameId: snap.selectedEventVideogameId || selEv?.videogameId || ''
    });
    snap.detectedGame = detected;
    return detected;
  };

  const commitSyncedStore = (provider, synced, attemptTs) => {
    const detectedGame = enrichTournamentDetectedGame(synced);
    const caps = synced.capabilities || computeTournamentCapabilities({
      entrantsCount: synced.entrantsCount,
      phases: synced.phases,
      bracket: synced.bracket,
      pools: synced.pools,
      standings: synced.standings,
      entrants: synced.entrants,
      sets: synced.sets,
      streamQueue: synced.streamQueue
    });
    synced.capabilities = caps;
    tournamentSyncStore = {
      version: 1,
      syncMeta: {
        status: 'ok',
        syncing: false,
        provider,
        tournamentId: String(synced.tournament?.id || ''),
        tournamentName: String(synced.tournament?.name || ''),
        tournamentSlug: String(synced.tournament?.slug || ''),
        eventId: String(synced.selectedEventId || ''),
        eventName: String(synced.selectedEventName || ''),
        gameName: String(synced.gameName || detectedGame?.name || ''),
        detectedGame: detectedGame || null,
        entrantsCount: Number(synced.entrantsCount || (synced.entrants || []).length || 0),
        lifecycleState: String(synced.lifecycle?.state || ''),
        lifecycleLabel: String(synced.lifecycle?.label || ''),
        standingsStatus: String(synced.lifecycle?.standingsStatus || (synced.standings?.isCompleted ? 'final' : 'provisional')),
        excludedSidePhases: Array.isArray(synced.lifecycle?.excludedSidePhases) ? synced.lifecycle.excludedSidePhases : [],
        capabilities: caps,
        lastAttemptAt: attemptTs || Date.now(),
        lastSyncAt: Number(synced.syncedAt || Date.now()),
        error: '',
        warnings: Array.isArray(synced.warnings) ? synced.warnings : []
      },
      data: synced
    };
    // Mirror into tournamentSnapshots[provider] for backwards compatibility.
    tournamentSnapshots[provider] = synced;
    saveTournamentSyncStore();
    broadcastTournamentSync();
    broadcastTournamentActive();
    refreshVsMatchHistoryOnSync(synced);

    // Real-time OBS sync: if OBS Brackets or Results is ALREADY bound to THIS SAME live tournament,
    // refresh matches, pools, standings & newly registered entrants in-place (preserving styles, no introNonce replay).
    let liveObsChanged = false;
    const lc = synced.lifecycle || {};
    const stStatus = lc.standingsStatus || (synced.standings?.isCompleted ? 'final' : 'provisional');
    const syncedSlug = String(synced.tournament?.slug || '').trim().toLowerCase();
    const syncedEvId = String(synced.selectedEventId || '').trim();
    const syncedEntCount = Number(synced.entrantsCount || (synced.entrants || []).length || 0);
    const bkLinkedSlug = String(currentState.brackets?.linkedTournamentSlug || currentState.brackets?.logoTournamentSlug || '').trim().toLowerCase();
    const bkLinkedEvId = String(currentState.brackets?.linkedEventId || '').trim();
    const bkTitleLow = String(currentState.brackets?.title || '').trim().toLowerCase();
    const syncedTNameLow = String(synced.tournament?.name || '').trim().toLowerCase();
    const bkLegacyTitleMatch = !bkLinkedSlug && Boolean(syncedTNameLow) && bkTitleLow.startsWith(syncedTNameLow);
    const bkSameTourney = (!syncedSlug || (Boolean(bkLinkedSlug) && bkLinkedSlug === syncedSlug) || bkLegacyTitleMatch)
      && (!syncedEvId || !bkLinkedEvId || bkLinkedEvId === syncedEvId);

    if (currentState.brackets?.dataOrigin === provider && bkSameTourney) {
      const curCut = Number(currentState.brackets.bracketCut || 8) || 8;
      const slice = synced.bracket?.byCut?.[curCut] || synced.bracket?.byCut?.[String(curCut)] || synced.bracket?.byCut?.[8] || synced.bracket || {};
      const top8Slots = synced.bracket?.byCut?.[8]?.slots || synced.bracket?.byCut?.['8']?.slots || slice.slots || synced.bracket?.slots || null;
      const syncedPools = Array.isArray(synced.pools?.list) ? synced.pools.list : [];
      const curPoolId = String(currentState.brackets.poolTreePoolId || '');
      const keepPoolId = (curPoolId && syncedPools.some(p => String(p.id) === curPoolId))
        ? curPoolId
        : (synced.pools?.poolTreePoolId || syncedPools[0]?.id || '');
      const keepPoolObj = syncedPools.find(p => String(p.id) === String(keepPoolId)) || syncedPools[0] || null;
      const keepPoolTree = (keepPoolId && synced.pools?.treesByPoolId?.[keepPoolId]) || synced.pools?.poolTreeData || null;
      const prevSub = String(currentState.brackets.subtitle || '');
      const nextSub = /\b\d+\s+ENTRANTS\b/i.test(prevSub)
        ? prevSub.replace(/\b\d+\s+ENTRANTS\b/i, `${syncedEntCount} ENTRANTS`)
        : prevSub;
      const nextFullCount = Number(caps?.fullBracketCap || syncedEntCount || currentState.brackets.bracketFullCount || 0);

      currentState.brackets = {
        ...currentState.brackets,
        linkedTournamentSlug: syncedSlug || currentState.brackets.linkedTournamentSlug || '',
        linkedEventId: syncedEvId || currentState.brackets.linkedEventId || '',
        ...((!currentState.brackets.game && !currentState.brackets.gameLabel && detectedGame)
          ? { game: detectedGame.id || '', gameLabel: detectedGame.id ? '' : (detectedGame.badge || detectedGame.name || '') }
          : {}),
        bracketFullCount: nextFullCount,
        bracketPhaseId: String(slice.selectedPhaseId || slice.phaseId || currentState.brackets.bracketPhaseId || ''),
        bracketPhaseName: slice.selectedPhaseName || slice.phaseName || currentState.brackets.bracketPhaseName || '',
        bracketTree: slice.bracketTree !== undefined ? slice.bracketTree : (currentState.brackets.bracketTree || null),
        availablePhases: Array.isArray(synced.phases) ? synced.phases : (currentState.brackets.availablePhases || []),
        pools: syncedPools,
        poolsPhaseId: String(synced.pools?.selectedPhaseId || synced.pools?.phaseId || currentState.brackets.poolsPhaseId || ''),
        poolTreePoolId: syncedPools.length ? String(keepPoolId) : '',
        poolTreeTitle: syncedPools.length
          ? (keepPoolObj ? `${keepPoolObj.name} — ${keepPoolObj.subtitle || synced.pools?.selectedPhaseName || 'POOLS'}` : (synced.pools?.poolTreeTitle || ''))
          : '',
        poolTreeData: syncedPools.length ? keepPoolTree : null,
        top16Rows: Array.isArray(synced.standings?.rows) ? synced.standings.rows : [],
        standingsStatus: stStatus,
        entrants: Array.isArray(synced.entrants) ? synced.entrants : [],
        entrantsCount: syncedEntCount,
        ...(nextSub !== prevSub ? { subtitle: nextSub } : {}),
        lifecycleState: lc.state || currentState.brackets.lifecycleState || ''
      };
      if (top8Slots) {
        currentState.top8 = {
          ...(currentState.top8 || {}),
          sourceSlots: { ...top8Slots },
          lastBracketSyncAt: Number(synced.syncedAt || Date.now())
        };
      }
      liveObsChanged = true;
    }
    const resLinkedSlug = String(currentState.results?.linkedTournamentSlug || currentState.results?.logoTournamentSlug || '').trim().toLowerCase();
    const resLinkedEvId = String(currentState.results?.linkedEventId || '').trim();
    const resLinkedName = String(currentState.results?.linkedTournament || '').trim().toLowerCase();
    const syncedTName = String(synced.tournament?.name || '').trim().toLowerCase();
    const resSameTourney = (!resLinkedSlug || !syncedSlug || resLinkedSlug === syncedSlug)
      && (!resLinkedName || !syncedTName || resLinkedName === syncedTName)
      && (!syncedEvId || !resLinkedEvId || resLinkedEvId === syncedEvId);

    if (currentState.results?.linkedProvider === provider && resSameTourney && Array.isArray(synced.standings?.rows) && synced.standings.rows.length) {
      const prevByName = new Map(
        (currentState.results.placements || [])
          .filter(p => p?.name)
          .map(p => [String(p.name).trim().toLowerCase(), p])
      );
      const nextPlacements = synced.standings.rows.slice(0, 12).map((row, idx) => {
        const prev = prevByName.get(String(row.name || '').trim().toLowerCase()) || null;
        return {
          ...(prev || {}),
          place: row.place || (idx + 1),
          name: row.name,
          sponsor: row.sponsor ?? prev?.sponsor ?? '',
          flag: row.flag || prev?.flag || '',
          region: row.region || prev?.region || '',
          avatar: row.avatar || prev?.avatar || '',
          handle: row.handle || prev?.handle || '',
          seed: row.seed ?? prev?.seed ?? null
        };
      });
      currentState.results = {
        ...currentState.results,
        linkedTournamentSlug: syncedSlug || currentState.results.linkedTournamentSlug || '',
        linkedEventId: syncedEvId || currentState.results.linkedEventId || '',
        entrantsCount: String(syncedEntCount || currentState.results.entrantsCount || ''),
        tournamentStatus: synced.standings?.isCompleted ? 'completed' : 'live',
        standingsStatus: stStatus,
        lastSyncAt: Number(synced.syncedAt || Date.now()),
        placements: nextPlacements
      };
      liveObsChanged = true;
    }

    // Keep VS Splash "Up Next" queue match fresh when sets advance or TBD slots resolve (respecting manualOverride)
    const curNm = currentState.vs?.nextMatch;
    if (curNm && !curNm.manualOverride && curNm.setId && (!curNm.provider || curNm.provider === provider)) {
      const allSets = [...(synced.streamQueue || []), ...(synced.sets || [])];
      const freshMatch = allSets.find(s => s && String(s.id) === String(curNm.setId));
      const activeId = String(currentState.activeMatch?.setId || '');
      let nextCandidate = null;
      if (freshMatch && freshMatch.state !== 'complete' && String(freshMatch.id) !== activeId) {
        nextCandidate = freshMatch;
      } else if (!freshMatch || freshMatch.state === 'complete') {
        nextCandidate = allSets.find(s => s && s.state !== 'complete' && String(s.id) !== activeId && (s.p1?.name || s.p2?.name) && s.p1?.name !== 'TBD' && s.p2?.name !== 'TBD') || null;
      }
      if (nextCandidate) {
        const updatedNm = {
          setId: nextCandidate.id,
          provider,
          roundText: nextCandidate.roundText || curNm.roundText || 'UP NEXT',
          format: curNm.format ?? currentState.format ?? 'FT3',
          p1: {
            ...(curNm.p1 || {}),
            name: nextCandidate.p1?.name || 'TBD',
            sponsor: nextCandidate.p1?.sponsor || '',
            flag: nextCandidate.p1?.flag || '',
            region: nextCandidate.p1?.region || '',
            bracket: nextCandidate.p1?.bracket || '',
            seed: nextCandidate.p1?.seed ? String(nextCandidate.p1.seed) : '',
            avatar: nextCandidate.p1?.avatar || '',
            handle: nextCandidate.p1?.handle || '',
            character: nextCandidate.p1?.character || (String(nextCandidate.p1?.name || '').toLowerCase() === String(curNm.p1?.name || '').toLowerCase() ? (curNm.p1?.character || '') : ''),
            score: Number(nextCandidate.p1?.score || 0)
          },
          p2: {
            ...(curNm.p2 || {}),
            name: nextCandidate.p2?.name || 'TBD',
            sponsor: nextCandidate.p2?.sponsor || '',
            flag: nextCandidate.p2?.flag || '',
            region: nextCandidate.p2?.region || '',
            bracket: nextCandidate.p2?.bracket || '',
            seed: nextCandidate.p2?.seed ? String(nextCandidate.p2.seed) : '',
            avatar: nextCandidate.p2?.avatar || '',
            handle: nextCandidate.p2?.handle || '',
            character: nextCandidate.p2?.character || (String(nextCandidate.p2?.name || '').toLowerCase() === String(curNm.p2?.name || '').toLowerCase() ? (curNm.p2?.character || '') : ''),
            score: Number(nextCandidate.p2?.score || 0)
          }
        };
        if (JSON.stringify(updatedNm) !== JSON.stringify(curNm)) {
          currentState.vs = { ...currentState.vs, nextMatch: updatedNm };
          liveObsChanged = true;
        }
      }
    }
    if (liveObsChanged) {
      // Clear _cid/_seq so EVERY connected client (including the Panel that last edited state) accepts this server push!
      currentState._cid = '';
      currentState._seq = 0;
      currentState.lastEvent = { type: 'tournament-live-refresh', provider, ts: Date.now() };
      scheduleStatePersist();
      broadcastState();
    }
  };

  if (pathname === '/api/tournament/sync' && req.method === 'GET') {
    if (tournamentSyncStore?.data && tournamentSyncStore.data.detectedGame === undefined) {
      const dg = enrichTournamentDetectedGame(tournamentSyncStore.data);
      if (tournamentSyncStore.syncMeta) tournamentSyncStore.syncMeta.detectedGame = dg || null;
    }
    return sendJson(res, 200, { ok: true, ...tournamentSyncStore });
  }

  if (pathname === '/api/tournament/sync' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const rawReqUrl = String(body.url || '').trim().toLowerCase();
      const reqKey = `${String(body.provider || '').toLowerCase()}|${rawReqUrl}|${String(body.eventId || '')}|${String(body.phaseId || '')}`;
      // Server-side in-flight lock: deduplicate only identical requests; switching event/tournament starts a fresh sync!
      if (activeStartggSyncPromise) {
        if (reqKey === activeStartggSyncKey || body.background) {
          const sharedResult = await activeStartggSyncPromise;
          return sendJson(res, sharedResult.ok ? 200 : 400, { ...sharedResult, deduped: true });
        }
        syncGeneration++;
      }

      const runSync = async () => {
        const prevMeta = tournamentSyncStore.syncMeta || {};
        const prevData = tournamentSyncStore.data || null;
        const rawUrl = String(body.url || '').trim();
        let targetProv = String(body.provider || '').toLowerCase();
        if (!targetProv) {
          if (/parry\.gg/i.test(rawUrl)) targetProv = 'parrygg';
          else if (/challonge\.com/i.test(rawUrl)) targetProv = 'challonge';
          else if (/(start|smash)\.gg/i.test(rawUrl)) targetProv = 'startgg';
          else if (['challonge', 'startgg', 'parrygg'].includes(activeTournamentProvider)) targetProv = activeTournamentProvider;
          else if (['challonge', 'startgg', 'parrygg'].includes(prevMeta.provider)) targetProv = prevMeta.provider;
          else if (integrationsCfg.provider === 'parrygg' && integrationsCfg.parryggUrl) targetProv = 'parrygg';
          else if (integrationsCfg.provider === 'challonge' && integrationsCfg.challongeUrl) targetProv = 'challonge';
          else targetProv = 'startgg';
        }
        if (!['startgg', 'challonge', 'parrygg'].includes(targetProv)) {
          throw new Error(`Unsupported sync provider: ${targetProv}. Use Start.gg, Challonge, or Parry.gg.`);
        }

        const attemptTs = Date.now();
        const myGen = syncGeneration;
        const prevForSameProv = prevData?.provider === targetProv ? prevData : null;
        const url = targetProv === 'challonge'
          ? String(rawUrl || integrationsCfg.challongeUrl || prevForSameProv?.tournament?.slug || '').trim()
          : targetProv === 'parrygg'
            ? String(rawUrl || integrationsCfg.parryggUrl || prevForSameProv?.tournament?.slug || '').trim()
            : String(rawUrl || integrationsCfg.startggUrl || prevForSameProv?.tournament?.slug || '').trim();
        const token = getAuthToken(targetProv, body.token);

        // CRITICAL: Never leak eventId, selectedPoolId, or previousData from a DIFFERENT tournament!
        const sameTourney = isSameTournamentSlug(targetProv, url, prevForSameProv?.tournament?.slug);
        const safePrevData = sameTourney ? prevForSameProv : null;
        if (!sameTourney) clearSeedCache();

        const isBackground = Boolean(body.background);
        if (rawUrl) {
          if (targetProv === 'challonge') integrationsCfg.challongeUrl = rawUrl;
          else if (targetProv === 'parrygg') integrationsCfg.parryggUrl = rawUrl;
          else integrationsCfg.startggUrl = rawUrl;
          saveIntegrationsSafe();
        }
        if (body.token && body.token !== '__KEEP__') sessionTokens[targetProv] = token;

        // Avoid flashing red error loops on silent background 15s polling if token isn't loaded yet
        if (isBackground && !token && (targetProv === 'startgg' || targetProv === 'challonge')) {
          return {
            ok: false,
            authRequired: true,
            error: `Missing ${targetProv} API token. Enter your token in the Tournaments tab.`
          };
        }

        // Broadcast transient 'syncing' status ONLY for explicit manual syncs (never flicker the bar on silent 15s background polling!)
        if (!isBackground) {
          tournamentSyncStore = {
            version: 1,
            syncMeta: {
              ...prevMeta,
              provider: targetProv,
              status: 'syncing',
              syncing: true,
              lastAttemptAt: attemptTs,
              error: ''
            },
            data: safePrevData
          };
          broadcastTournamentSync();
        }

        try {
          let syncedRaw;
          if (targetProv === 'challonge') {
            const selectedPoolId = body.selectedPoolId || safePrevData?.pools?.poolTreePoolId || null;
            syncedRaw = await syncChallongeTournament({
              url,
              apiKey: token,
              selectedPoolId,
              previousData: safePrevData
            });
          } else if (targetProv === 'parrygg') {
            const snapMatchesUrl = isSameTournamentSlug('parrygg', url, tournamentSnapshots.parrygg?.tournament?.slug);
            const eventId = body.eventId || (snapMatchesUrl ? tournamentSnapshots.parrygg?.selectedEventId : null) || safePrevData?.selectedEventId || null;
            const selectedPoolId = body.selectedPoolId || safePrevData?.pools?.poolTreePoolId || null;
            syncedRaw = await syncParryggTournament({
              url,
              apiKey: token,
              eventId,
              phaseId: body.phaseId || null,
              selectedPoolId,
              previousData: safePrevData
            });
          } else {
            const snapMatchesUrl = isSameTournamentSlug('startgg', url, tournamentSnapshots.startgg?.tournament?.slug);
            const eventId = body.eventId || (snapMatchesUrl ? tournamentSnapshots.startgg?.selectedEventId : null) || safePrevData?.selectedEventId || null;
            const phaseId = body.phaseId || null;
            const poolsPhaseId = body.poolsPhaseId || null;
            const selectedPoolId = body.selectedPoolId || safePrevData?.pools?.poolTreePoolId || null;
            syncedRaw = await syncStartGGTournament({
              url,
              token,
              eventId,
              phaseId,
              poolsPhaseId,
              selectedPoolId,
              previousData: safePrevData
            });
          }
          if (myGen !== syncGeneration) {
            return { ok: false, aborted: true, error: 'Sync cancelled because tournament was cleared.' };
          }
          const synced = await attachCachedTournamentLogo(syncedRaw);
          if (myGen !== syncGeneration) {
            return { ok: false, aborted: true, error: 'Sync cancelled because tournament was cleared.' };
          }
          commitSyncedStore(targetProv, synced, attemptTs);
          startggRateLimitUntil = 0;
          startggRateLimitBackoffMs = 30000;
          return { ok: true, ...tournamentSyncStore };
        } catch (err) {
          if (myGen !== syncGeneration) {
            return { ok: false, aborted: true, error: 'Sync cancelled.' };
          }
          const errMsg = String(err?.message || `${targetProv} synchronization failed.`);
          const isAuthErr = /api token|api key|unauthorized|forbidden|permission|401|403/i.test(errMsg);
          const isRateLimit = /429|rate.?limit|too many requests/i.test(errMsg);
          if (isRateLimit) {
            const retryAfterMs = Number(err?.retryAfterMs || 0);
            const waitMs = retryAfterMs > 0 ? Math.min(180000, retryAfterMs) : startggRateLimitBackoffMs;
            startggRateLimitUntil = Date.now() + waitMs;
            startggRateLimitBackoffMs = Math.min(120000, startggRateLimitBackoffMs * 2);
          }
          if (isBackground && isAuthErr) {
            return { ok: false, authRequired: true, error: errMsg };
          }
          // Preserve last successful snapshot & lastSyncAt on failure!
          tournamentSyncStore = {
            version: 1,
            syncMeta: {
              ...prevMeta,
              provider: targetProv,
              status: 'error',
              syncing: false,
              lastAttemptAt: attemptTs,
              lastSyncAt: prevMeta.lastSyncAt || (prevData?.syncedAt || null),
              error: errMsg,
              warnings: Array.isArray(prevMeta.warnings) ? prevMeta.warnings : []
            },
            data: prevData
          };
          saveTournamentSyncStore();
          broadcastTournamentSync();
          return { ok: false, authRequired: isAuthErr, error: tournamentSyncStore.syncMeta.error, ...tournamentSyncStore };
        }
      };

      activeStartggSyncKey = reqKey;
      const thisPromise = runSync().finally(() => {
        if (activeStartggSyncPromise === thisPromise) {
          activeStartggSyncPromise = null;
          activeStartggSyncKey = '';
        }
      });
      activeStartggSyncPromise = thisPromise;
      const out = await thisPromise;
      return sendJson(res, out.ok ? 200 : 400, out);
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // --- API: Connect / Refresh Tournament (Start.gg | Challonge | Demo — Strictly Isolated per Provider!) ---
  if (pathname === '/api/tournament/connect' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const provider = body.provider || integrationsCfg.provider || 'startgg';
      const isolated = Boolean(body.isolated);
      if (!isolated) syncGeneration++;
      if (!isolated || !activeTournamentProvider) {
        integrationsCfg.provider = provider;
        activeTournamentProvider = provider;
      }

      if (provider === 'demo') {
        const demoGame = resolveDemoGameId(body.demoGame || body.game || currentState.vs?.game || 'tekken8');
        const snap = await attachCachedTournamentLogo(getDemoSyncedSnapshot(demoGame, 64));
        enrichTournamentDetectedGame(snap);
        tournamentSnapshots.demo = snap;
        // If Demo is taking over as active (not isolated behind a live Start.gg/Challonge/Parry.gg), clear stale Layer 1 real store so old real events never leak into Demo!
        if (!isolated && !tournamentSnapshots.startgg && !tournamentSnapshots.challonge && !tournamentSnapshots.parrygg && tournamentSyncStore?.data) {
          tournamentSyncStore = structuredClone(DEFAULT_TOURNAMENT_SYNC_STORE);
          saveTournamentSyncStore();
          broadcastTournamentSync();
        }
        broadcastTournamentActive();
        refreshVsMatchHistoryOnSync(snap);
        return sendJson(res, 200, { ...snap, _tournamentSync: tournamentSyncStore, _status: summarizeTournamentStatus() });
      }

      if (provider === 'startgg') {
        const myGen = syncGeneration;
        const url = String(body.url ?? integrationsCfg.startggUrl ?? '').trim();
        const token = getAuthToken('startgg', body.token);
        if (url) integrationsCfg.startggUrl = url;
        if (body.rememberToken !== undefined) integrationsCfg.persistTokens = Boolean(body.rememberToken);
        if (body.token && body.token !== '__KEEP__') sessionTokens.startgg = token;
        saveIntegrationsSafe();

        const prevSame = tournamentSyncStore?.data?.provider === 'startgg' && isSameTournamentSlug('startgg', url, tournamentSyncStore.data.tournament?.slug)
          ? tournamentSyncStore.data
          : null;
        if (!prevSame) clearSeedCache();

        // Unified 1-click Connect + Sync: downloads Sets, Queue, Entrants, Pools, Brackets (Top 8/16/32), Standings & Logo in ONE pass!
        let data;
        try {
          data = await attachCachedTournamentLogo(await syncStartGGTournament({
            url,
            token,
            eventId: body.eventId || (prevSame?.selectedEventId || null),
            previousData: prevSame
          }));
        } catch {
          data = await attachCachedTournamentLogo(await connectStartGG(url, token));
        }
        if (myGen !== syncGeneration) {
          return sendJson(res, 409, { error: 'Connection aborted because tournament was cleared.' });
        }
        enrichTournamentDetectedGame(data);
        tournamentSnapshots.startgg = data;
        if (!isolated && data?.bracket) {
          commitSyncedStore('startgg', data, Date.now());
        }
        return sendJson(res, 200, {
          ...data,
          _synced: Boolean(!isolated && data?.bracket),
          _tournamentSync: !isolated ? tournamentSyncStore : null,
          _status: summarizeTournamentStatus()
        });
      }

      if (provider === 'challonge') {
        const myGen = syncGeneration;
        const url = String(body.url ?? integrationsCfg.challongeUrl ?? '').trim();
        const key = getAuthToken('challonge', body.token);
        if (url) integrationsCfg.challongeUrl = url;
        if (body.rememberToken !== undefined) integrationsCfg.persistTokens = Boolean(body.rememberToken);
        if (body.token && body.token !== '__KEEP__') sessionTokens.challonge = key;
        saveIntegrationsSafe();

        const prevSame = tournamentSyncStore?.data?.provider === 'challonge' && isSameTournamentSlug('challonge', url, tournamentSyncStore.data.tournament?.slug)
          ? tournamentSyncStore.data
          : null;
        if (!prevSame) clearSeedCache();

        // Single REST call builds complete unified Layer 1 snapshot (Top 8/16/32, Pools, Pool Tree, Standings, Entrants, Sets & Capabilities!)
        const data = await attachCachedTournamentLogo(await syncChallongeTournament({ url, apiKey: key, previousData: prevSame }));
        if (myGen !== syncGeneration) {
          return sendJson(res, 409, { error: 'Connection aborted because tournament was cleared.' });
        }
        enrichTournamentDetectedGame(data);
        tournamentSnapshots.challonge = data;
        if (!isolated) commitSyncedStore('challonge', data, Date.now());
        return sendJson(res, 200, {
          ...data,
          _synced: !isolated,
          _tournamentSync: !isolated ? tournamentSyncStore : null,
          _status: summarizeTournamentStatus()
        });
      }

      if (provider === 'parrygg') {
        const myGen = syncGeneration;
        const url = String(body.url ?? integrationsCfg.parryggUrl ?? '').trim();
        const key = getAuthToken('parrygg', body.token);
        if (url) integrationsCfg.parryggUrl = url;
        if (body.rememberToken !== undefined) integrationsCfg.persistTokens = Boolean(body.rememberToken);
        if (body.token && body.token !== '__KEEP__') sessionTokens.parrygg = key;
        saveIntegrationsSafe();

        const prevSame = tournamentSyncStore?.data?.provider === 'parrygg' && isSameTournamentSlug('parrygg', url, tournamentSyncStore.data.tournament?.slug)
          ? tournamentSyncStore.data
          : null;
        if (!prevSame) clearSeedCache();

        const data = await attachCachedTournamentLogo(await syncParryggTournament({
          url,
          apiKey: key,
          eventId: body.eventId || (prevSame?.selectedEventId || null),
          previousData: prevSame
        }));
        if (myGen !== syncGeneration) {
          return sendJson(res, 409, { error: 'Connection aborted because tournament was cleared.' });
        }
        enrichTournamentDetectedGame(data);
        tournamentSnapshots.parrygg = data;
        if (!isolated) commitSyncedStore('parrygg', data, Date.now());
        return sendJson(res, 200, {
          ...data,
          _synced: !isolated,
          _tournamentSync: !isolated ? tournamentSyncStore : null,
          _status: summarizeTournamentStatus()
        });
      }

      return sendJson(res, 400, { error: `Unknown provider: ${provider}` });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Pull & Cache Official Tournament / Event Logo (Start.gg | Challonge | Demo) ---
  if (pathname === '/api/tournament/logo' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const syncedData = tournamentSyncStore?.data || null;
      const provider = body.provider || syncedData?.provider || activeTournamentProvider || integrationsCfg.provider || 'startgg';
      const provSnap = getProviderSnap(provider);
      let tName = '';
      let tSlug = '';
      let rawLogo = '';

      if (!body.forceRefresh && syncedData?.provider === provider && syncedData?.tournament?.cachedLogoUrl) {
        return sendJson(res, 200, {
          ok: true,
          provider: syncedData.provider,
          tournamentName: syncedData.tournament.name,
          tournamentSlug: syncedData.tournament.slug,
          logoUrl: syncedData.tournament.cachedLogoUrl
        });
      }

      if (!body.forceRefresh && provSnap?.tournament?.cachedLogoUrl) {
        return sendJson(res, 200, {
          ok: true,
          provider: provSnap.provider,
          tournamentName: provSnap.tournament.name,
          tournamentSlug: provSnap.tournament.slug,
          logoUrl: provSnap.tournament.cachedLogoUrl
        });
      }

      if (provider === 'demo') {
        const demo = getDemoTournament(body.demoGame || body.game || provSnap?.gameId);
        tName = demo.tournament.name;
        tSlug = demo.tournament.slug;
        rawLogo = demo.tournament.logoUrl;
      } else if (provider === 'startgg') {
        const url = String(body.url || integrationsCfg.startggUrl || '').trim();
        const token = getAuthToken('startgg', body.token);
        if (!url || !token) {
          return sendJson(res, 400, { error: 'Connect a start.gg tournament first in the Tournaments tab.' });
        }
        const meta = await fetchStartGGTournamentLogo(url, token);
        tName = meta.name;
        tSlug = meta.slug;
        rawLogo = meta.logoUrl;
      } else if (provider === 'challonge') {
        const url = String(body.url || integrationsCfg.challongeUrl || '').trim();
        const key = getAuthToken('challonge', body.token);
        if (!url || !key) {
          return sendJson(res, 400, { error: 'Connect a Challonge tournament first in the Tournaments tab.' });
        }
        const meta = await fetchChallongeTournamentLogo(url, key);
        tName = meta.name;
        tSlug = meta.slug;
        rawLogo = meta.logoUrl;
      } else if (provider === 'parrygg') {
        const url = String(body.url || integrationsCfg.parryggUrl || '').trim();
        const key = getAuthToken('parrygg', body.token);
        if (!url) {
          return sendJson(res, 400, { error: 'Connect a Parry.gg tournament first in the Tournaments tab.' });
        }
        const meta = await fetchParryggTournamentLogo(url, key);
        tName = meta.name;
        tSlug = meta.slug;
        rawLogo = meta.logoUrl;
      }

      if (!rawLogo) {
        return sendJson(res, 404, { error: `No official event logo was found on ${provider.toUpperCase()} for "${tName || 'this tournament'}". You can still upload a custom PNG.` });
      }
      const cached = await assets.cacheRemoteBrandingLogo(rawLogo, tSlug || tName || 'event');
      const finalUrl = cached?.url || rawLogo;
      if (provSnap?.tournament && provSnap.tournament.slug === tSlug) {
        provSnap.tournament.logoUrl = rawLogo;
        provSnap.tournament.cachedLogoUrl = finalUrl;
      }
      if (tournamentSyncStore?.data?.tournament && (!tSlug || tournamentSyncStore.data.tournament.slug === tSlug)) {
        tournamentSyncStore.data.tournament.logoUrl = rawLogo;
        tournamentSyncStore.data.tournament.cachedLogoUrl = finalUrl;
        saveTournamentSyncStore();
      }
      return sendJson(res, 200, {
        ok: true,
        provider,
        tournamentName: tName,
        tournamentSlug: tSlug,
        logoUrl: finalUrl
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Switch Start.gg Event Sets ---
  if (pathname === '/api/tournament/sets' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const provider = body.provider || activeTournamentProvider || 'startgg';
      const provSnap = getProviderSnap(provider);
      if (provider === 'demo') {
        const demo = getDemoTournament(body.demoGame || body.game || provSnap?.gameId);
        return sendJson(res, 200, { sets: demo.sets, streamQueue: demo.streamQueue, gameId: demo.gameId });
      }
      if (provider === 'startgg') {
        const token = getAuthToken('startgg');
        const sets = await fetchStartGGEventSets(body.eventId, token);
        let seeding = { phases: [], selectedPhaseId: null, seedingAvailable: false, seeds: [] };
        try {
          const evMeta = provSnap?.events?.find(e => String(e.id) === String(body.eventId));
          seeding = await fetchStartGGEventSeeds(body.eventId, token, null, evMeta?.phases || null);
        } catch { }
        if (provSnap) {
          provSnap.selectedEventId = String(body.eventId);
          const evMeta2 = provSnap.events?.find(e => String(e.id) === String(body.eventId));
          if (evMeta2) {
            provSnap.selectedEventName = evMeta2.name || provSnap.selectedEventName;
            provSnap.gameName = evMeta2.game || '';
            provSnap.selectedEventVideogameId = evMeta2.videogameId || '';
          }
          enrichTournamentDetectedGame(provSnap);
          provSnap.sets = sets;
          provSnap.phases = seeding.phases;
          provSnap.selectedPhaseId = seeding.selectedPhaseId;
          provSnap.seedingAvailable = seeding.seedingAvailable;
          provSnap.seeds = seeding.seeds;
        }
        return sendJson(res, 200, {
          sets,
          ...seeding,
          selectedEventId: String(body.eventId),
          detectedGame: provSnap?.detectedGame || null
        });
      }
      if (provider === 'challonge') {
        const data = await connectChallonge(integrationsCfg.challongeUrl, getAuthToken('challonge'));
        tournamentSnapshots.challonge = data;
        return sendJson(res, 200, {
          sets: data.sets,
          streamQueue: data.streamQueue,
          phases: data.phases,
          selectedPhaseId: data.selectedPhaseId,
          seedingAvailable: data.seedingAvailable,
          seeds: data.seeds
        });
      }
      if (provider === 'parrygg') {
        const url = String(body.url || integrationsCfg.parryggUrl || provSnap?.tournament?.slug || '').trim();
        const data = await attachCachedTournamentLogo(await syncParryggTournament({
          url,
          apiKey: getAuthToken('parrygg', body.token),
          eventId: body.eventId || provSnap?.selectedEventId || null,
          previousData: provSnap
        }));
        tournamentSnapshots.parrygg = data;
        if (activeTournamentProvider === 'parrygg' || tournamentSyncStore?.data?.provider === 'parrygg') {
          commitSyncedStore('parrygg', data, Date.now());
        }
        return sendJson(res, 200, {
          sets: data.sets,
          streamQueue: data.streamQueue,
          phases: data.phases,
          selectedPhaseId: data.selectedPhaseId,
          seedingAvailable: data.seedingAvailable,
          seeds: data.seeds,
          events: data.events,
          selectedEventId: data.selectedEventId
        });
      }
      return sendJson(res, 400, { error: 'Unsupported provider' });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Fetch / Refresh Phase Seeding Table (Start.gg GraphQL | Challonge | Demo) ---
  if (pathname === '/api/tournament/seeding' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const provider = body.provider || activeTournamentProvider || integrationsCfg.provider || 'startgg';
      const provSnap = getProviderSnap(provider);
      const phaseId = body.phaseId || null;
      const forceRefresh = Boolean(body.forceRefresh);
      let seeding = null;

      if (provider === 'demo') {
        seeding = getDemoSeeding(phaseId || 'demo-ph-pools', body.demoGame || body.game || provSnap?.gameId);
      } else if (provider === 'startgg') {
        const eventId = body.eventId || provSnap?.selectedEventId;
        const token = getAuthToken('startgg', body.token);
        if (!eventId) throw new Error('Connect a start.gg event first in the Tournaments tab.');
        const evMeta = provSnap?.events?.find(e => String(e.id) === String(eventId));
        seeding = await fetchStartGGEventSeeds(eventId, token, phaseId, forceRefresh ? null : (evMeta?.phases || null), forceRefresh);
      } else if (provider === 'challonge') {
        if (!forceRefresh && provSnap && Array.isArray(provSnap.seeds)) {
          seeding = {
            phases: provSnap.phases || [{ id: 'main', name: 'Main Bracket', numSeeds: provSnap.seeds.length, phaseOrder: 1 }],
            selectedPhaseId: 'main',
            seedingAvailable: Boolean(provSnap.seedingAvailable),
            seeds: provSnap.seeds
          };
        } else {
          const snap = await connectChallonge(integrationsCfg.challongeUrl, getAuthToken('challonge', body.token));
          tournamentSnapshots.challonge = snap;
          seeding = {
            phases: snap.phases,
            selectedPhaseId: snap.selectedPhaseId,
            seedingAvailable: snap.seedingAvailable,
            seeds: snap.seeds
          };
        }
      } else if (provider === 'parrygg') {
        if (!forceRefresh && provSnap && Array.isArray(provSnap.seeds)) {
          seeding = {
            phases: provSnap.phases || [],
            selectedPhaseId: phaseId || provSnap.selectedPhaseId || provSnap.phases?.[0]?.id || null,
            seedingAvailable: Boolean(provSnap.seedingAvailable),
            seeds: provSnap.seeds
          };
        } else {
          const snap = await syncParryggTournament({
            url: integrationsCfg.parryggUrl || provSnap?.tournament?.slug || '',
            apiKey: getAuthToken('parrygg', body.token),
            eventId: body.eventId || provSnap?.selectedEventId || null,
            phaseId
          });
          tournamentSnapshots.parrygg = snap;
          seeding = {
            phases: snap.phases,
            selectedPhaseId: snap.selectedPhaseId,
            seedingAvailable: snap.seedingAvailable,
            seeds: snap.seeds
          };
        }
      } else {
        throw new Error(`Unsupported provider: ${provider}`);
      }

      const targetSnap = getProviderSnap(provider);
      if (targetSnap && seeding) {
        targetSnap.phases = seeding.phases;
        targetSnap.selectedPhaseId = seeding.selectedPhaseId;
        targetSnap.seedingAvailable = seeding.seedingAvailable;
        targetSnap.seeds = seeding.seeds;
      }
      return sendJson(res, 200, { ok: true, provider, ...seeding });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Pull Exact Phase Bracket Tree + Canonical 11-Slot Top 8 (Start.gg / Challonge / Demo) ---
  if (pathname === '/api/tournament/bracket' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const provider = body.provider || activeTournamentProvider || integrationsCfg.provider || 'startgg';
      const targetGame = body.demoGame || body.game || currentState.vs?.game || currentState.results?.game || 'tekken8';
      const cut = body.cut === 'all' ? 'all' : normalizeBracketCut(body.cut || 8);
      const requestedPhaseId = body.phaseId ? String(body.phaseId) : null;
      let out = null;

      if (provider === 'demo') {
        out = getDemoBracket(resolveDemoGameId(targetGame), cut);
      } else if (provider === 'startgg') {
        let snap = getProviderSnap('startgg');
        const token = getAuthToken('startgg', body.token);
        const url = String(body.url || integrationsCfg.startggUrl || '').trim();
        if (!snap && url && token) {
          snap = await attachCachedTournamentLogo(await connectStartGG(url, token));
          tournamentSnapshots.startgg = snap;
        }
        const eventId = body.eventId || snap?.selectedEventId;
        if (!eventId) throw new Error('Connect a start.gg event first in the Tournaments tab.');
        out = await fetchStartGGPhaseBracket(eventId, token, requestedPhaseId, cut);
        if (snap?.tournament?.cachedLogoUrl) out.logoUrl = snap.tournament.cachedLogoUrl;
        if (snap && Array.isArray(out.phases) && out.phases.length) snap.phases = out.phases;
      } else if (provider === 'challonge') {
        const url = String(body.url || integrationsCfg.challongeUrl || '').trim();
        const key = getAuthToken('challonge', body.token);
        if (!url || !key) throw new Error('Connect a Challonge tournament first in the Tournaments tab.');
        const resCh = await fetchChallongeBracket(url, key, cut, requestedPhaseId);
        if (resCh.snap) {
          tournamentSnapshots.challonge = await attachCachedTournamentLogo(resCh.snap);
          if (tournamentSnapshots.challonge?.tournament?.cachedLogoUrl) resCh.logoUrl = tournamentSnapshots.challonge.tournament.cachedLogoUrl;
        }
        const { snap: _drop, ...cleanOut } = resCh;
        out = cleanOut;
      } else if (provider === 'parrygg') {
        let pSnap = getProviderSnap('parrygg');
        const url = String(body.url || integrationsCfg.parryggUrl || pSnap?.tournament?.slug || '').trim();
        if (!url) throw new Error('Connect a Parry.gg tournament first in the Tournaments tab.');
        const effCut = cut === 'all' ? 64 : normalizeBracketCut(cut);
        const existingSlice = pSnap?.bracket?.byCut?.[effCut] || pSnap?.bracket?.byCut?.[String(effCut)] || pSnap?.bracket || null;
        const needResync = !pSnap || body.forceRefresh || (requestedPhaseId && String(existingSlice?.selectedPhaseId || existingSlice?.phaseId || '') !== requestedPhaseId);
        if (needResync) {
          pSnap = await attachCachedTournamentLogo(await syncParryggTournament({
            url,
            apiKey: getAuthToken('parrygg', body.token),
            eventId: body.eventId || pSnap?.selectedEventId || null,
            phaseId: requestedPhaseId
          }));
          tournamentSnapshots.parrygg = pSnap;
        }
        const chosenSlice = (!requestedPhaseId && (pSnap.bracket?.byCut?.[effCut] || pSnap.bracket?.byCut?.[String(effCut)])) || pSnap.bracket || {};
        out = {
          provider: 'parrygg',
          tournamentName: pSnap.tournament?.name || '',
          eventName: pSnap.selectedEventName || '',
          entrantsCount: pSnap.entrantsCount || (pSnap.entrants || []).length || 0,
          logoUrl: pSnap.tournament?.cachedLogoUrl || pSnap.tournament?.logoUrl || '',
          selectedPhaseId: chosenSlice.selectedPhaseId || chosenSlice.phaseId || null,
          selectedPhaseName: chosenSlice.selectedPhaseName || chosenSlice.phaseName || 'Main Bracket',
          phaseId: chosenSlice.selectedPhaseId || chosenSlice.phaseId || null,
          phaseName: chosenSlice.selectedPhaseName || chosenSlice.phaseName || 'Main Bracket',
          phases: pSnap.phases || [],
          bracketType: chosenSlice.bracketType || 'DOUBLE_ELIMINATION',
          format: chosenSlice.format || null,
          slots: chosenSlice.slots || pSnap.bracket?.slots || {},
          hasReset: Boolean(chosenSlice.hasReset),
          bracketTree: chosenSlice.bracketTree || null,
          lifecycle: pSnap.lifecycle || null
        };
      } else {
        throw new Error(`Unsupported provider: ${provider}`);
      }

      // Enrich bracket slot & tree players with characters/flags/avatars/handles from local playersDb
      const enrichPlayerFromDb = (pl) => {
        if (!pl || !pl.name || pl.name === 'TBD') return;
        const saved = playersDb.find(p => p.name.toLowerCase() === pl.name.toLowerCase());
        if (saved) {
          if (!pl.character && saved.character) pl.character = saved.character;
          if (!pl.sponsor && saved.sponsor) pl.sponsor = saved.sponsor;
          if (!pl.flag && saved.flag) pl.flag = saved.flag;
          if (!pl.region && saved.region) pl.region = saved.region;
          if (!pl.avatar && saved.avatar) pl.avatar = saved.avatar;
          if (!pl.handle && saved.handle) pl.handle = saved.handle;
        }
      };
      const allSlotPlayers = [];
      for (const slot of Object.values(out.slots || {})) {
        for (const side of ['p1', 'p2']) {
          const pl = slot[side];
          if (!pl || !pl.name || pl.name === 'TBD') continue;
          enrichPlayerFromDb(pl);
          allSlotPlayers.push(pl);
        }
      }
      if (out.bracketTree) {
        for (const col of [...(out.bracketTree.winnersRounds || []), ...(out.bracketTree.losersRounds || []), ...(out.bracketTree.rrRounds || [])]) {
          for (const m of (col.sets || [])) {
            enrichPlayerFromDb(m.p1);
            enrichPlayerFromDb(m.p2);
          }
        }
      }
      // Auto-assign distinct random fighters from the active game's roster for any player without a valid character!
      if (body.autoFillChars !== false) {
        out.autoAssignedChars = await autoFillMissingChars(allSlotPlayers, targetGame, { replaceInvalid: true });
      }
      const treeSetCount = out.bracketTree
        ? [...(out.bracketTree.winnersRounds || []), ...(out.bracketTree.losersRounds || []), ...(out.bracketTree.rrRounds || [])]
          .reduce((acc, c) => acc + (c.sets || []).filter(s => s.p1?.name !== 'TBD' || s.p2?.name !== 'TBD').length, 0)
        : 0;
      out.matchedSets = Math.max(
        treeSetCount,
        Object.values(out.slots || {}).filter(s => s.p1?.name !== 'TBD' || s.p2?.name !== 'TBD').length
      );
      return sendJson(res, 200, { ok: true, ...out });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Pull Real Tournament Pools / Phase Groups + Pool Tree + Standings (Start.gg / Challonge / Demo) ---
  if (pathname === '/api/tournament/pools' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const provider = body.provider || activeTournamentProvider || integrationsCfg.provider || 'demo';
      const provSnap = getProviderSnap(provider);
      const demoGame = resolveDemoGameId(body.demoGame || body.game || provSnap?.gameId || currentState.vs?.game || 'tekken8');
      const requestedPhaseId = body.phaseId ? String(body.phaseId) : null;
      const selectedPoolId = body.poolId ? String(body.poolId) : null;
      let result;

      if (provider === 'demo') {
        const dp = getDemoPools(demoGame, selectedPoolId);
        result = {
          ...dp,
          poolTreeSlots: getDemoPoolTree(demoGame),
          top16Rows: getDemoStandingsRows(demoGame, 64)
        };
      } else if (provider === 'startgg') {
        let sggSnap = provSnap;
        const token = getAuthToken('startgg', body.token);
        const url = String(body.url || integrationsCfg.startggUrl || '').trim();
        let eventId = body.eventId || sggSnap?.selectedEventId;
        if (!eventId && url && token) {
          sggSnap = await attachCachedTournamentLogo(await connectStartGG(url, token));
          tournamentSnapshots.startgg = sggSnap;
          eventId = sggSnap.selectedEventId;
        }
        if (!eventId) throw new Error('Connect a start.gg event first in the Tournaments tab.');
        result = await fetchStartGGPools(eventId, token, requestedPhaseId, selectedPoolId);
      } else if (provider === 'challonge') {
        const url = String(body.url || integrationsCfg.challongeUrl || '').trim();
        const key = getAuthToken('challonge', body.token);
        if (!url || !key) throw new Error('Connect a Challonge tournament first in the Tournaments tab.');
        result = await fetchChallongePools(url, key, selectedPoolId);
      } else if (provider === 'parrygg') {
        let pSnap = provSnap;
        const url = String(body.url || integrationsCfg.parryggUrl || pSnap?.tournament?.slug || '').trim();
        if (!url) throw new Error('Connect a Parry.gg tournament first in the Tournaments tab.');
        if (!pSnap || selectedPoolId || body.forceRefresh) {
          pSnap = await attachCachedTournamentLogo(await syncParryggTournament({
            url,
            apiKey: getAuthToken('parrygg', body.token),
            eventId: body.eventId || pSnap?.selectedEventId || null,
            selectedPoolId
          }));
          tournamentSnapshots.parrygg = pSnap;
        }
        result = {
          provider: 'parrygg',
          available: Boolean(pSnap.pools?.available),
          hasGroups: Boolean(pSnap.pools?.hasGroups),
          selectedPhaseId: pSnap.pools?.selectedPhaseId || pSnap.pools?.phaseId || '',
          selectedPhaseName: pSnap.pools?.selectedPhaseName || pSnap.pools?.phaseName || 'Pools',
          phaseId: pSnap.pools?.selectedPhaseId || pSnap.pools?.phaseId || null,
          phaseName: pSnap.pools?.selectedPhaseName || pSnap.pools?.phaseName || 'Pools',
          phases: pSnap.phases || [],
          pools: pSnap.pools?.list || [],
          poolTreePoolId: pSnap.pools?.poolTreePoolId || null,
          poolTreeTitle: pSnap.pools?.poolTreeTitle || '',
          poolTreeData: pSnap.pools?.poolTreeData || null,
          treesByPoolId: pSnap.pools?.treesByPoolId || {},
          top16Rows: pSnap.standings?.rows || []
        };
      } else {
        throw new Error(`Unsupported provider: ${provider}`);
      }

      // Enrich pool players & standings rows from local playersDb
      for (const pool of (result.pools || [])) {
        for (const pl of (pool.players || [])) {
          const saved = playersDb.find(p => p.name.toLowerCase() === String(pl.name || '').toLowerCase());
          if (saved) {
            if (!pl.flag && saved.flag) pl.flag = saved.flag;
            if (!pl.sponsor && saved.sponsor) pl.sponsor = saved.sponsor;
            if (!pl.character && saved.character) pl.character = saved.character;
          }
        }
      }
      for (const pl of (result.top16Rows || [])) {
        const saved = playersDb.find(p => p.name.toLowerCase() === String(pl.name || '').toLowerCase());
        if (saved) {
          if (!pl.flag && saved.flag) pl.flag = saved.flag;
          if (!pl.sponsor && saved.sponsor) pl.sponsor = saved.sponsor;
          if (!pl.character && saved.character) pl.character = saved.character;
        }
      }
      return sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Pull Complete Deduplicated Tournament Roster / Entrants (No artificial 64 cap!) ---
  if (pathname === '/api/tournament/entrants' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const provider = body.provider || activeTournamentProvider || integrationsCfg.provider || 'demo';
      const provSnap = getProviderSnap(provider);
      const demoGame = resolveDemoGameId(body.demoGame || body.game || provSnap?.gameId || currentState.vs?.game || 'tekken8');

      if (provider === 'demo') {
        const count = Math.max(8, Math.min(1024, Number(body.count || 64)));
        const roster = getDemoEntrantsRoster(demoGame, count);
        return sendJson(res, 200, { ok: true, ...roster });
      }

      if (provider === 'startgg') {
        // Prefer already-synced centralized Layer 1 store unless forceRefresh is explicitly requested
        const synced = tournamentSyncStore?.data;
        if (!body.forceRefresh && synced?.provider === 'startgg' && Array.isArray(synced.entrants) && synced.entrants.length > 0 && (!body.eventId || String(synced.selectedEventId) === String(body.eventId))) {
          return sendJson(res, 200, {
            ok: true,
            provider: 'startgg',
            fromSyncStore: true,
            tournamentName: synced.tournament?.name || '',
            eventName: synced.selectedEventName || '',
            entrantsCount: synced.entrants.length,
            lifecycle: synced.lifecycle || null,
            entrants: synced.entrants
          });
        }
        const token = getAuthToken('startgg', body.token);
        const eventId = body.eventId || provSnap?.selectedEventId || synced?.selectedEventId;
        if (!eventId) throw new Error('Connect a start.gg event first in the Tournaments tab.');
        const fetched = await fetchStartGGEventEntrantsAll(eventId, token);
        const merged = consolidateTournamentEntrants({
          entrants: fetched.entrants,
          seeds: synced?.seeds || provSnap?.seeds || [],
          pools: synced?.pools?.list || [],
          standings: synced?.standings?.rows || [],
          sets: synced?.sets || provSnap?.sets || []
        });
        return sendJson(res, 200, {
          ok: true,
          provider: 'startgg',
          fromSyncStore: false,
          tournamentName: synced?.tournament?.name || provSnap?.tournament?.name || '',
          eventName: synced?.selectedEventName || '',
          entrantsCount: merged.length,
          entrantsMeta: { totalCount: fetched.totalCount, pagesFetched: fetched.pagesFetched, totalPages: fetched.totalPages, truncated: fetched.truncated },
          lifecycle: synced?.lifecycle || null,
          entrants: merged
        });
      }

      if (provider === 'challonge') {
        const synced = tournamentSyncStore?.data;
        if (!body.forceRefresh && synced?.provider === 'challonge' && Array.isArray(synced.entrants) && synced.entrants.length > 0) {
          return sendJson(res, 200, {
            ok: true,
            provider: 'challonge',
            fromSyncStore: true,
            tournamentName: synced.tournament?.name || '',
            eventName: synced.selectedEventName || '',
            entrantsCount: synced.entrants.length,
            lifecycle: synced.lifecycle || null,
            entrants: synced.entrants
          });
        }
        const url = String(body.url || integrationsCfg.challongeUrl || '').trim();
        const key = getAuthToken('challonge', body.token);
        let chSnap = provSnap;
        if (!chSnap || body.forceRefresh) {
          if (!url || !key) throw new Error('Connect a Challonge tournament first in the Tournaments tab.');
          chSnap = await attachCachedTournamentLogo(await syncChallongeTournament({ url, apiKey: key }));
          commitSyncedStore('challonge', chSnap, Date.now());
        }
        const chEntrants = Array.isArray(chSnap.entrants) && chSnap.entrants.length
          ? chSnap.entrants
          : consolidateTournamentEntrants({
            entrants: chSnap.participants || [],
            seeds: chSnap.seeds || [],
            sets: chSnap.sets || []
          });
        return sendJson(res, 200, {
          ok: true,
          provider: 'challonge',
          tournamentName: chSnap.tournament?.name || '',
          eventName: chSnap.events?.[0]?.name || '',
          entrantsCount: chEntrants.length,
          lifecycle: chSnap.lifecycle || null,
          entrants: chEntrants
        });
      }

      if (provider === 'parrygg') {
        const synced = tournamentSyncStore?.data;
        if (!body.forceRefresh && synced?.provider === 'parrygg' && Array.isArray(synced.entrants) && synced.entrants.length > 0) {
          return sendJson(res, 200, {
            ok: true,
            provider: 'parrygg',
            fromSyncStore: true,
            tournamentName: synced.tournament?.name || '',
            eventName: synced.selectedEventName || '',
            entrantsCount: synced.entrants.length,
            lifecycle: synced.lifecycle || null,
            entrants: synced.entrants
          });
        }
        const url = String(body.url || integrationsCfg.parryggUrl || provSnap?.tournament?.slug || '').trim();
        let pSnap = provSnap;
        if (!pSnap || body.forceRefresh) {
          if (!url) throw new Error('Connect a Parry.gg tournament first in the Tournaments tab.');
          pSnap = await attachCachedTournamentLogo(await syncParryggTournament({ url, apiKey: getAuthToken('parrygg', body.token), eventId: body.eventId || null }));
          commitSyncedStore('parrygg', pSnap, Date.now());
        }
        const pEntrants = Array.isArray(pSnap.entrants) && pSnap.entrants.length ? pSnap.entrants : (pSnap.participants || []);
        return sendJson(res, 200, {
          ok: true,
          provider: 'parrygg',
          tournamentName: pSnap.tournament?.name || '',
          eventName: pSnap.selectedEventName || '',
          entrantsCount: pEntrants.length,
          lifecycle: pSnap.lifecycle || null,
          entrants: pEntrants
        });
      }

      throw new Error(`Unsupported provider: ${provider}`);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Pull Single Pool Ordered Bracket / Round Robin Tree (Start.gg / Challonge / Demo) ---
  if (pathname === '/api/tournament/pool-tree' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const provider = body.provider || activeTournamentProvider || integrationsCfg.provider || 'demo';
      const poolId = String(body.poolId || '').trim();
      const provSnap = getProviderSnap(provider);
      const demoGame = resolveDemoGameId(body.demoGame || body.game || provSnap?.gameId || currentState.vs?.game || 'tekken8');

      let result;
      if (provider === 'demo' || poolId.startsWith('pool-')) {
        result = getDemoPoolTreeData(demoGame, poolId || 'pool-a1');
      } else if (provider === 'startgg') {
        if (!poolId) throw new Error('Select a Start.gg pool first.');
        const token = getAuthToken('startgg', body.token);
        result = await fetchStartGGPoolTree(poolId, token, {
          displayIdentifier: body.displayIdentifier || '',
          phaseName: body.phaseName || 'POOLS',
          bracketType: body.bracketType || ''
        });
      } else if (provider === 'challonge') {
        const url = String(body.url || integrationsCfg.challongeUrl || '').trim();
        const key = getAuthToken('challonge', body.token);
        if (!url || !key) throw new Error('Connect a Challonge tournament first.');
        const ch = await fetchChallongePools(url, key, poolId);
        result = {
          provider: 'challonge',
          poolTreePoolId: ch.poolTreePoolId,
          poolTreeTitle: ch.poolTreeTitle,
          poolTreeData: ch.poolTreeData
        };
      } else if (provider === 'parrygg') {
        const cachedTree = !body.forceRefresh && poolId ? provSnap?.pools?.treesByPoolId?.[String(poolId)] : null;
        if (cachedTree) {
          const cachedPool = (provSnap.pools?.list || []).find(p => String(p.id) === String(poolId)) || null;
          result = {
            provider: 'parrygg',
            poolTreePoolId: String(poolId),
            poolTreeTitle: cachedPool ? `${cachedPool.name} — ${cachedPool.subtitle || provSnap.pools?.selectedPhaseName || 'POOLS'}` : (provSnap.pools?.poolTreeTitle || ''),
            poolTreeData: cachedTree,
            ...(cachedPool ? { pool: cachedPool } : {})
          };
        } else {
          const url = String(body.url || integrationsCfg.parryggUrl || provSnap?.tournament?.slug || '').trim();
          if (!url) throw new Error('Connect a Parry.gg tournament first.');
          const pSnap = await syncParryggTournament({ url, apiKey: getAuthToken('parrygg', body.token), eventId: body.eventId || provSnap?.selectedEventId || null, selectedPoolId: poolId });
          tournamentSnapshots.parrygg = pSnap;
          result = {
            provider: 'parrygg',
            poolTreePoolId: pSnap.pools?.poolTreePoolId || poolId,
            poolTreeTitle: pSnap.pools?.poolTreeTitle || '',
            poolTreeData: pSnap.pools?.poolTreeData || null
          };
        }
      } else {
        throw new Error(`Unsupported provider: ${provider}`);
      }
      return sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Pull Tournament Standings (Top 8 / 12 / 16 / 32 / 64) from Start.gg / Challonge / Demo ---
  if (pathname === '/api/tournament/standings' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const provider = body.provider || activeTournamentProvider || integrationsCfg.provider || 'startgg';
      const targetGame = body.demoGame || body.game || currentState.results?.game || currentState.vs?.game || 'tekken8';
      const limit = Math.max(8, Math.min(64, Number(body.limit || 12)));
      let result = null;
      if (provider === 'demo') {
        result = limit > 12
          ? { ...getDemoStandings(resolveDemoGameId(targetGame)), placements: getDemoStandingsRows(resolveDemoGameId(targetGame), limit) }
          : getDemoStandings(resolveDemoGameId(targetGame));
      } else if (provider === 'startgg') {
        let sggSnap = getProviderSnap('startgg');
        let eventId = body.eventId || sggSnap?.selectedEventId;
        const token = getAuthToken('startgg', body.token);
        const url = String(body.url || integrationsCfg.startggUrl || '').trim();
        if (!eventId && url && token) {
          sggSnap = await attachCachedTournamentLogo(await connectStartGG(url, token));
          tournamentSnapshots.startgg = sggSnap;
          eventId = sggSnap.selectedEventId;
        }
        if (!eventId) throw new Error('Connect a start.gg event first in the Tournaments tab.');
        result = await fetchStartGGStandings(eventId, token, limit);
      } else if (provider === 'challonge') {
        const url = String(body.url || integrationsCfg.challongeUrl || '').trim();
        const key = getAuthToken('challonge', body.token);
        if (!url || !key) throw new Error('Connect a Challonge tournament first in the Tournaments tab.');
        result = await fetchChallongeStandings(url, key, limit);
      } else if (provider === 'parrygg') {
        let pSnap = getProviderSnap('parrygg');
        const url = String(body.url || integrationsCfg.parryggUrl || pSnap?.tournament?.slug || '').trim();
        if (!url) throw new Error('Connect a Parry.gg tournament first in the Tournaments tab.');
        if (!pSnap || body.forceRefresh) {
          pSnap = await attachCachedTournamentLogo(await syncParryggTournament({ url, apiKey: getAuthToken('parrygg', body.token), eventId: body.eventId || pSnap?.selectedEventId || null }));
          tournamentSnapshots.parrygg = pSnap;
        }
        result = {
          provider: 'parrygg',
          tournamentName: pSnap.tournament?.name || '',
          tournamentSlug: pSnap.tournament?.slug || '',
          eventName: pSnap.selectedEventName || '',
          entrantsCount: pSnap.entrantsCount || 0,
          logoUrl: pSnap.tournament?.logoUrl || '',
          cachedLogoUrl: pSnap.tournament?.cachedLogoUrl || '',
          status: pSnap.standings?.isCompleted ? 'completed' : 'live',
          placements: (pSnap.standings?.rows || []).slice(0, limit)
        };
      } else {
        throw new Error(`Unsupported provider: ${provider}`);
      }
      if (result?.logoUrl) {
        try {
          const cached = await assets.cacheRemoteBrandingLogo(result.logoUrl, result.tournamentSlug || result.tournamentName);
          if (cached?.url) result.cachedLogoUrl = cached.url;
        } catch { }
      }
      // Enrich characters/flags/avatars/seeds strictly from the MATCHING provider snapshot seeds + local playersDb
      const provSnap = getProviderSnap(provider);
      const snapSeeds = Array.isArray(provSnap?.seeds) ? provSnap.seeds : [];
      for (const pl of (result.placements || [])) {
        if (!pl.seed && snapSeeds.length) {
          const sHit = snapSeeds.find(x => String(x.name || '').toLowerCase() === String(pl.name || '').toLowerCase());
          const resolved = cleanSeedNum(sHit?.initialSeed ?? sHit?.seed ?? sHit?.phaseSeed);
          if (resolved) pl.seed = resolved;
        }
        const saved = playersDb.find(p => p.name.toLowerCase() === String(pl.name || '').toLowerCase());
        if (saved) {
          if (!pl.character && saved.character) pl.character = saved.character;
          if (!pl.sponsor && saved.sponsor) pl.sponsor = saved.sponsor;
          if (!pl.flag && saved.flag) pl.flag = saved.flag;
          if (!pl.region && saved.region) pl.region = saved.region;
          if (!pl.avatar && saved.avatar) pl.avatar = saved.avatar;
          if (!pl.seed && saved.seed) pl.seed = cleanSeedNum(saved.seed);
          if (!pl.handle && saved.handle) pl.handle = saved.handle;
        }
      }
      if (body.autoFillChars !== false && Array.isArray(result.placements)) {
        result.autoAssignedChars = await autoFillMissingChars(result.placements, targetGame, { replaceInvalid: true });
      }
      return sendJson(res, 200, { ok: true, ...result });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Import Tournament Participants into local players.json ---
  if (pathname === '/api/tournament/import-players' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const provider = body.provider || activeTournamentProvider || 'startgg';
      const provSnap = getProviderSnap(provider);
      let imported = [];
      if (provider === 'demo') {
        imported = getDemoTournament(body.demoGame || body.game || provSnap?.gameId).participants;
      } else if (provider === 'startgg') {
        const eventId = body.eventId || provSnap?.selectedEventId;
        if (!eventId) throw new Error('Connect a start.gg event first.');
        imported = await fetchStartGGEntrants(eventId, getAuthToken('startgg'));
      } else if (provider === 'challonge') {
        const snap = provSnap || await connectChallonge(integrationsCfg.challongeUrl, getAuthToken('challonge'));
        imported = snap.participants || [];
      } else if (provider === 'parrygg') {
        const snap = provSnap || await syncParryggTournament({ url: integrationsCfg.parryggUrl, apiKey: getAuthToken('parrygg') });
        imported = snap.participants || snap.entrants || [];
      }
      const stats = mergeImportedPlayers(imported);
      return sendJson(res, 200, { ...stats, players: playersDb });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Report Set Result to Start.gg / Challonge / Demo (+ Auto-log History!) ---
  if (pathname === '/api/tournament/report' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const { provider, tournamentSlug, setId, winnerEntrantId, p1EntrantId, p2EntrantId, p1Score, p2Score, liveOnly } = body;
      let result = null;
      if (provider === 'demo') {
        result = reportDemoSet({ setId, winnerEntrantId, p1Score, p2Score });
        if (tournamentSnapshots.demo) {
          const demoGame = tournamentSnapshots.demo.gameId || currentState.vs?.game || 'tekken8';
          tournamentSnapshots.demo = await attachCachedTournamentLogo(getDemoSyncedSnapshot(demoGame, 64));
        }
        broadcastTournamentActive();
        if (tournamentSnapshots.demo) refreshVsMatchHistoryOnSync(tournamentSnapshots.demo);
      } else if (provider === 'startgg') {
        result = await reportStartGGSet({
          setId, winnerEntrantId, p1EntrantId, p2EntrantId, p1Score, p2Score,
          token: getAuthToken('startgg')
        });
      } else if (provider === 'challonge') {
        const chSnap = getProviderSnap('challonge');
        result = await reportChallongeMatch({
          tournamentSlug: tournamentSlug || chSnap?.tournament?.slug,
          matchId: setId,
          winnerEntrantId,
          p1Score,
          p2Score,
          apiKey: getAuthToken('challonge'),
          liveOnly: Boolean(liveOnly)
        });
      } else if (provider === 'parrygg') {
        const pSnap = getProviderSnap('parrygg');
        const mHit = (pSnap?.sets || []).find(s => String(s.id) === String(setId));
        result = await reportParryggMatch({
          matchId: setId,
          p1Score,
          p2Score,
          p1SlotIndex: mHit?.p1?.slotIndex ?? 0,
          p2SlotIndex: mHit?.p2?.slotIndex ?? 1,
          apiKey: getAuthToken('parrygg'),
          liveOnly: Boolean(liveOnly)
        });
      } else {
        throw new Error(`Unsupported provider: ${provider}`);
      }
      return sendJson(res, 200, { ok: true, result });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: VS Splash Competitive Intelligence (Start.gg Career Results & Tournament Match History) ---
  if (pathname === '/api/vs/event-logo' && req.method === 'GET') {
    try {
      const rawUrl = String(urlObj.searchParams.get('url') || '').trim();
      if (!rawUrl || !/^https:\/\//i.test(rawUrl)) return sendJson(res, 400, { error: 'Invalid logo URL' });
      const isAllowedLogoUrl = (uStr) => {
        try {
          const u = new URL(uStr);
          return u.protocol === 'https:' && /(^|\.)(start\.gg|smash\.gg|parry\.gg|parrygg\.b-cdn\.net|challonge\.com|cloudinary\.com)$/i.test(u.hostname);
        } catch {
          return false;
        }
      };
      if (!isAllowedLogoUrl(rawUrl)) return sendJson(res, 403, { error: 'Logo host not allowed' });

      const cacheDir = path.join(DATA_DIR, 'cache', 'event-logos');
      fs.mkdirSync(cacheDir, { recursive: true });
      let hash = 2166136261;
      for (let i = 0; i < rawUrl.length; i++) {
        hash ^= rawUrl.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      const key = `ev-${(hash >>> 0).toString(16)}`;
      const metaPath = path.join(cacheDir, `${key}.json`);
      const binPath = path.join(cacheDir, `${key}.bin`);

      if (fs.existsSync(metaPath) && fs.existsSync(binPath)) {
        const stBin = fs.statSync(binPath);
        if (stBin.size > 12) {
          const meta = readJsonSafe(metaPath, { ct: 'image/png' });
          const cType = String(meta.ct || 'image/png').toLowerCase();
          if (cType.includes('svg')) return sendJson(res, 415, { error: 'SVG event logo blocked' });
          res.writeHead(200, {
            'Content-Type': cType,
            'Cache-Control': 'public, max-age=604800',
            'X-Content-Type-Options': 'nosniff'
          });
          return res.end(fs.readFileSync(binPath));
        }
      }

      const fetched = await safeFetchBuffer(rawUrl, {
        isAllowedUrl: isAllowedLogoUrl,
        maxBytes: 10 * 1024 * 1024,
        timeoutMs: 8000,
        headers: { 'User-Agent': `FGC-Open-Scorebars/${APP_VERSION}` }
      });
      if (!fetched.ok || !fetched.buffer) return sendJson(res, fetched.status === 413 ? 413 : 404, { error: 'Logo unavailable' });
      const ct = String(fetched.headers?.get('content-type') || 'image/png').split(';')[0].trim().toLowerCase();
      if (!/^image\/(png|jpeg|jpg|webp|gif|avif)$/i.test(ct)) return sendJson(res, 415, { error: 'Unsupported image type' });
      const buf = fetched.buffer;
      if (buf.length < 12) return sendJson(res, 404, { error: 'Logo empty' });
      writeFileAtomic(binPath, buf);
      writeJsonAtomic(metaPath, { ct, url: rawUrl, ts: Date.now() });
      res.writeHead(200, {
        'Content-Type': ct,
        'Cache-Control': 'public, max-age=604800',
        'X-Content-Type-Options': 'nosniff'
      });
      return res.end(buf);
    } catch {
      return sendJson(res, 404, { error: 'Logo fetch failed' });
    }
  }

  if (pathname === '/api/vs/competitive-context' && req.method === 'GET') {
    const snap = getActiveVsCompetitiveSnap();
    const entrants = (Array.isArray(snap?.entrants) ? snap.entrants : []).map(e => ({
      entrantId: e.entrantId || '',
      playerId: e.playerId || '',
      userSlug: e.userSlug || '',
      name: e.name || '',
      sponsor: e.sponsor || '',
      flag: e.flag || '',
      region: e.region || '',
      seed: e.seed ?? null,
      avatar: e.avatar || ''
    }));
    const { p1, p2 } = getActiveVsDisplayPlayers();
    return sendJson(res, 200, {
      ok: true,
      hasStartggToken: Boolean(getAuthToken('startgg')),
      provider: snap?.provider || '',
      tournamentName: snap?.tournament?.name || '',
      tournamentSlug: snap?.tournament?.slug || '',
      eventId: snap?.selectedEventId || '',
      eventName: snap?.selectedEventName || '',
      videogameId: snap?.selectedEventVideogameId || '',
      gameName: snap?.gameName || '',
      entrantsCount: entrants.length,
      entrants: entrants.slice(0, 512),
      activePlayers: {
        p1: { name: p1?.name || '', sponsor: p1?.sponsor || '', entrantId: resolveSideActiveMatchEntrantId('p1') },
        p2: { name: p2?.name || '', sponsor: p2?.sponsor || '', entrantId: resolveSideActiveMatchEntrantId('p2') }
      }
    });
  }

  if (pathname === '/api/vs/player-stats' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const side = body.side === 'p2' ? 'p2' : 'p1';
      const out = await computePlayerCompetitiveStats({
        side,
        playerId: body.playerId || '',
        entrantId: body.entrantId || '',
        userInput: body.userInput || '',
        name: body.name || '',
        filterByGame: Boolean(body.filterByGame ?? currentState.vs?.palmaresFilterGame),
        forceRefresh: Boolean(body.forceRefresh),
        includeCareer: body.includeCareer !== false,
        includeEventSets: body.includeEventSets !== false
      });

      if (body.applyToState !== false) {
        const key = side === 'p1' ? 'p1Stats' : 'p2Stats';
        const prev = currentState.vs?.[key] || structuredClone(DEFAULT_VS.p1Stats);
        const manualPalmares = Array.isArray(prev.palmares) ? prev.palmares.filter(x => x && x.manual) : [];
        const mergedPalmares = body.keepManualPalmares !== false
          ? [...manualPalmares, ...out.palmares]
          : out.palmares;
        currentState.vs[key] = {
          ...prev,
          playerId: out.resolvedProfile.playerId || '',
          userSlug: out.resolvedProfile.userSlug || '',
          entrantId: out.resolvedProfile.entrantId || '',
          linkedName: out.resolvedProfile.linkedName || prev.linkedName || '',
          profileUrl: out.resolvedProfile.profileUrl || '',
          source: out.source || prev.source || '',
          updatedAt: Date.now(),
          palmares: mergedPalmares,
          matchHistory: out.matchHistory
        };
        currentState._cid = '';
        currentState._seq = 0;
        scheduleStatePersist();
        broadcastState();
      }

      return sendJson(res, 200, { ...out, state: body.applyToState !== false ? currentState : undefined });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (pathname === '/api/vs/sync-stats' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const { p1, p2 } = getActiveVsDisplayPlayers();
      const vs = currentState.vs || {};
      const filterByGame = Boolean(body.filterByGame ?? vs.palmaresFilterGame);
      const forceRefresh = Boolean(body.forceRefresh);
      const results = {};

      for (const [side, pl] of [['p1', p1], ['p2', p2]]) {
        const key = side === 'p1' ? 'p1Stats' : 'p2Stats';
        const prev = vs[key] || structuredClone(DEFAULT_VS.p1Stats);
        const pName = String(pl?.name || '').trim();
        const samePlayer = prev.linkedName && pName && prev.linkedName.toLowerCase() === pName.toLowerCase();
        const out = await computePlayerCompetitiveStats({
          side,
          playerId: samePlayer ? (prev.playerId || '') : '',
          entrantId: resolveSideActiveMatchEntrantId(side) || (samePlayer ? (prev.entrantId || '') : ''),
          name: pName,
          filterByGame,
          forceRefresh,
          includeCareer: body.includeCareer !== false,
          includeEventSets: body.includeEventSets !== false
        });
        const manualPalmares = (samePlayer && Array.isArray(prev.palmares)) ? prev.palmares.filter(x => x && x.manual) : [];
        currentState.vs[key] = {
          ...prev,
          playerId: out.resolvedProfile.playerId || '',
          userSlug: out.resolvedProfile.userSlug || '',
          entrantId: out.resolvedProfile.entrantId || '',
          linkedName: out.resolvedProfile.linkedName || pName,
          profileUrl: out.resolvedProfile.profileUrl || '',
          source: out.source || '',
          updatedAt: Date.now(),
          palmares: [...manualPalmares, ...out.palmares],
          matchHistory: out.matchHistory
        };
        results[side] = out;
      }

      currentState._cid = '';
      currentState._seq = 0;
      scheduleStatePersist();
      broadcastState();
      return sendJson(res, 200, { ok: true, results, state: currentState });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  // --- API: Local Match History & H2H ---
  if (pathname === '/api/history') {
    if (req.method === 'GET') {
      return sendJson(res, 200, historyDb);
    }
    if (req.method === 'POST') {
      try {
        const body = await readBody(req);
        if (body.action === 'delete' && body.id) {
          historyDb = historyDb.filter(h => h.id !== body.id);
        } else if (body.action === 'clear') {
          historyDb = [];
        } else {
          const entry = {
            id: `match-${Date.now()}`,
            ts: Date.now(),
            provider: body.provider || 'local',
            tournament: String(body.tournament || currentState.tournament || 'Local').trim(),
            round: String(body.round || currentState.round || '').trim(),
            format: String(body.format || currentState.format || '').trim(),
            p1: body.p1 || currentState.p1,
            p2: body.p2 || currentState.p2,
            winnerSide: body.winnerSide || (Number(body.p1?.score ?? 0) >= Number(body.p2?.score ?? 0) ? 'p1' : 'p2')
          };
          historyDb.unshift(entry);
          historyDb = historyDb.slice(0, 500);
        }
        writeJsonAtomic(HISTORY_FILE, historyDb);
        return sendJson(res, 200, historyDb);
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }
  }

  // --- API: Multi-Game Character Assets & Local Cache (StreamHelperAssets) ---
  if (pathname === '/api/assets/games' && req.method === 'GET') {
    try {
      const includeAll = urlObj.searchParams.get('all') !== '0';
      const refresh = urlObj.searchParams.get('refresh') === '1';
      return sendJson(res, 200, await assets.listGames(includeAll, refresh));
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (pathname === '/api/assets/roster' && req.method === 'GET') {
    try {
      const game = urlObj.searchParams.get('game') || currentState.vs?.game || 'tekken8';
      const pack = urlObj.searchParams.get('pack') || currentState.vs?.pack || 'full';
      return sendJson(res, 200, await assets.getRoster(game, pack));
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/assets/meta' && req.method === 'GET') {
    try {
      const game = urlObj.searchParams.get('game') || 'tekken8';
      return sendJson(res, 200, await assets.getGameMeta(game));
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if ((pathname === '/api/assets/stock' || pathname === '/api/assets/variant' || pathname === '/api/assets/stage') && req.method === 'GET') {
    try {
      const kind = pathname.split('/').pop();
      const game = urlObj.searchParams.get('game') || (kind === 'stock' || kind === 'stage' ? 'ssbu' : 'riotpl');
      const name = urlObj.searchParams.get('name') || urlObj.searchParams.get('char') || '';
      const skin = Math.max(0, Number(urlObj.searchParams.get('skin') || 0) || 0);
      if (!name.trim()) {
        res.writeHead(404);
        return res.end('Missing asset name');
      }
      const resolved = await assets.ensureSubAssetIcon(kind, game, name, skin);
      if (!resolved?.filePath || !fs.existsSync(resolved.filePath)) {
        res.writeHead(404);
        return res.end('Asset icon not found');
      }
      const ext = path.extname(resolved.filePath).toLowerCase();
      const hdrs = {
        'Content-Type': MIME_TYPES[ext] || 'image/png',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': resolved.custom ? 'no-cache, must-revalidate' : 'public, max-age=86400',
        'X-Content-Type-Options': 'nosniff'
      };
      if (ext === '.svg') {
        hdrs['Content-Security-Policy'] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
      }
      res.writeHead(200, hdrs);
      return fs.createReadStream(resolved.filePath).pipe(res);
    } catch (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(err.message);
    }
  }

  if (pathname === '/api/assets/render' && req.method === 'GET') {
    try {
      const game = urlObj.searchParams.get('game') || 'tekken8';
      const pack = urlObj.searchParams.get('pack') || 'full';
      const charName = urlObj.searchParams.get('char') || '';
      const skin = Math.max(0, Number(urlObj.searchParams.get('skin') || 0) || 0);
      if (!charName.trim()) {
        res.writeHead(404);
        return res.end('No character specified');
      }
      const resolved = await assets.ensureCharacterRender(game, pack, charName, skin);
      if (!resolved?.filePath || !fs.existsSync(resolved.filePath)) {
        res.writeHead(404);
        return res.end('Character render not found');
      }
      const ext = path.extname(resolved.filePath).toLowerCase();
      const hdrs = {
        'Content-Type': MIME_TYPES[ext] || 'image/png',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': resolved.custom ? 'no-cache, must-revalidate' : 'public, max-age=86400',
        'X-Content-Type-Options': 'nosniff'
      };
      if (ext === '.svg') {
        hdrs['Content-Security-Policy'] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
      }
      res.writeHead(200, hdrs);
      return fs.createReadStream(resolved.filePath).pipe(res);
    } catch (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(err.message);
    }
  }

  // Deterministic server-side optical centering ratio for PNG renders & custom VS art
  // Guarantees 100% identical horizontal centering across Brave Shields, Chrome, Edge, OBS CEF & Export PNG
  if (pathname === '/api/assets/optical-shift' && req.method === 'GET') {
    try {
      const mediaParam = String(urlObj.searchParams.get('media') || '').trim();
      let filePath = null;
      let isCustom = false;
      if (mediaParam) {
        const m = mediaParam.match(/^\/?media\/(avatars|branding|custom|vs-art)\/(.+)$/);
        if (m) {
          filePath = assets.resolveMediaFile(m[1], m[2]);
          isCustom = true;
        }
      } else {
        const game = urlObj.searchParams.get('game') || 'tekken8';
        const pack = urlObj.searchParams.get('pack') || 'full';
        const charName = urlObj.searchParams.get('char') || '';
        const skin = Math.max(0, Number(urlObj.searchParams.get('skin') || 0) || 0);
        if (charName.trim()) {
          const resolved = await assets.ensureCharacterRender(game, pack, charName, skin);
          filePath = resolved?.filePath || null;
          isCustom = Boolean(resolved?.custom);
        }
      }
      if (!filePath || !fs.existsSync(filePath)) {
        return sendJson(res, 200, { ok: false, ratio: null });
      }
      const out = assets.computePngOpticalShift(filePath);
      res.setHeader('Cache-Control', isCustom ? 'no-cache, must-revalidate' : 'public, max-age=3600');
      return sendJson(res, 200, out);
    } catch {
      return sendJson(res, 200, { ok: false, ratio: null });
    }
  }

  if (pathname === '/api/assets/download-pack' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const status = await assets.startPackDownload(body.game || 'tekken8', body.pack || 'full');
      return sendJson(res, 200, status);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/assets/download-status' && req.method === 'GET') {
    return sendJson(res, 200, assets.getDownloadStatus());
  }

  // --- API: World & Regional Flag Catalog, On-Demand Image Cache & Bulk Pack Downloader ---
  if (pathname === '/api/flags/catalog' && req.method === 'GET') {
    return sendJson(res, 200, flagMgr.getCatalog());
  }

  if (pathname === '/api/flags/img' && req.method === 'GET') {
    try {
      const code = urlObj.searchParams.get('code') || '';
      const resolved = await flagMgr.ensureFlagImage(code);
      if (!resolved?.filePath || !fs.existsSync(resolved.filePath)) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Flag image not found');
      }
      const flagHdrs = {
        'Content-Type': resolved.mime || 'image/png',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=604800',
        'X-Content-Type-Options': 'nosniff'
      };
      if ((resolved.mime || '').includes('svg')) {
        flagHdrs['Content-Security-Policy'] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
      }
      res.writeHead(200, flagHdrs);
      return fs.createReadStream(resolved.filePath).pipe(res);
    } catch (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(err.message);
    }
  }

  if (pathname === '/api/flags/download-pack' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const status = flagMgr.startPackDownload({
        scope: body.scope || 'countries',
        continent: body.continent || '',
        country: body.country || ''
      });
      return sendJson(res, 200, status);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/flags/download-stop' && req.method === 'POST') {
    return sendJson(res, 200, flagMgr.stopPackDownload());
  }

  if (pathname === '/api/flags/download-status' && req.method === 'GET') {
    return sendJson(res, 200, flagMgr.getDownloadStatus());
  }

  if (pathname === '/api/flags/clear-cache' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      return sendJson(res, 200, flagMgr.clearCache({ scope: body.scope || 'all', country: body.country || '' }));
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/assets/clear-pack' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      return sendJson(res, 200, assets.clearPackCache(body.game, body.pack));
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Custom Character Packs, Custom Character Management & Bulk Folder Import ---
  if (pathname === '/api/assets/custom-packs' && req.method === 'GET') {
    try {
      return sendJson(res, 200, { ok: true, packs: assets.listCustomPacks() });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (pathname === '/api/assets/custom-packs/create' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const pack = assets.createCustomPack({ name: body.name, description: body.description });
      return sendJson(res, 200, { ok: true, pack, packs: assets.listCustomPacks() });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/assets/custom-packs/rename' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const pack = assets.renameCustomPack({ id: body.id, name: body.name, description: body.description });
      return sendJson(res, 200, { ok: true, pack, packs: assets.listCustomPacks() });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/assets/custom-packs/delete' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const out = assets.deleteCustomPack(body.id);
      return sendJson(res, 200, { ...out, packs: assets.listCustomPacks() });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/assets/custom-packs/delete-char' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const out = assets.deleteCustomPackCharacter(body.packId || body.id, body.slug || body.name);
      return sendJson(res, 200, out);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/assets/custom-char/delete' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const out = assets.deleteCustomCharacter(body.game, body.slug || body.name);
      return sendJson(res, 200, out);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/assets/bulk-import' && req.method === 'POST') {
    try {
      const body = await readBody(req, 48 * 1024 * 1024);
      const out = assets.bulkImportCharacters({
        targetType: body.targetType,
        game: body.game,
        packId: body.packId,
        newPackName: body.newPackName,
        newPackDescription: body.newPackDescription,
        overwrite: body.overwrite !== false,
        items: body.items
      });
      return sendJson(res, 200, out);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Upload Local Player Avatar, Tournament Logo, Custom Character PNG, or VS 1v1 Art ---
  if (pathname === '/api/upload' && req.method === 'POST') {
    try {
      const body = await readBody(req, 9 * 1024 * 1024);
      const saved = assets.saveUploadedImage({
        kind: body.kind,
        name: body.name,
        dataUrl: body.dataUrl,
        game: body.game
      });
      if (body.kind === 'team-logo' || body.kind === 'logo' || body.kind === 'branding') {
        broadcastBranding();
      }
      return sendJson(res, 200, {
        ok: true,
        url: saved.url,
        filename: saved.filename || '',
        name: saved.name || '',
        label: saved.label || '',
        tag: saved.tag || '',
        ...(saved.width !== undefined ? { width: saved.width, height: saved.height, vector: Boolean(saved.vector), size: saved.size, health: saved.health || 'ok', limits: saved.limits } : {})
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: List / Delete VS Splash 1v1 Custom Images (data/assets/_vs_custom/) ---
  if (pathname === '/api/media/vs-art' && req.method === 'GET') {
    try {
      return sendJson(res, 200, { ok: true, images: assets.listVsCustomImages() });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (pathname === '/api/media/vs-art/delete' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const out = assets.deleteVsCustomImage(body.filename);
      return sendJson(res, 200, out);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: List / Delete Cached & Uploaded Event Logos (data/branding/) ---
  if (pathname === '/api/media/logos' && req.method === 'GET') {
    try {
      const syncedT = tournamentSyncStore?.data?.tournament || null;
      const syncedProv = tournamentSyncStore?.data?.provider || tournamentSyncStore?.syncMeta?.provider || '';
      const activeSnap = (!syncedT && activeTournamentProvider) ? getProviderSnap(activeTournamentProvider) : null;
      const tInfo = syncedT || activeSnap?.tournament || null;
      return sendJson(res, 200, {
        ok: true,
        logos: assets.listBrandingLogos(),
        syncedTournament: tInfo ? {
          provider: syncedProv || activeSnap?.provider || '',
          name: tInfo.name || '',
          slug: tInfo.slug || '',
          logoUrl: tInfo.cachedLogoUrl || tInfo.logoUrl || ''
        } : null
      });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (pathname === '/api/media/team-logos' && req.method === 'GET') {
    try {
      const data = assets.listTeamSponsorLogos();
      return sendJson(res, 200, { ok: true, ...data });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (pathname === '/api/media/team-logos/rename' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const out = assets.renameTeamSponsorLogo(body.filename, body.tag);
      broadcastBranding();
      return sendJson(res, 200, out);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  if (pathname === '/api/media/logos/delete' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const out = assets.deleteBrandingLogo(body.filename);
      broadcastBranding();
      return sendJson(res, 200, out);
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- API: Same-origin Avatar Proxy for Start.gg / Challonge external profile photos (zero CORS canvas taint) ---
  if (pathname === '/api/avatar-proxy' && req.method === 'GET') {
    try {
      const rawUrl = urlObj.searchParams.get('url') || '';
      const allowedHosts = ['images.start.gg', 'www.start.gg', 'start.gg', 'images.smash.gg', 'challonge.com', 'assets.challonge.com', 'secure.gravatar.com', 's3.amazonaws.com', 'parry.gg', 'parrygg.b-cdn.net'];
      const isAllowedProxyUrl = (uStr) => {
        try {
          const u = new URL(uStr);
          return u.protocol === 'https:' && allowedHosts.some(h => u.hostname === h || u.hostname.endsWith(`.${h}`));
        } catch {
          return false;
        }
      };
      if (!isAllowedProxyUrl(rawUrl)) {
        res.writeHead(403, { 'X-Content-Type-Options': 'nosniff' });
        return res.end('Host not allowed');
      }
      const fetched = await safeFetchBuffer(rawUrl, {
        isAllowedUrl: isAllowedProxyUrl,
        maxBytes: 6 * 1024 * 1024,
        timeoutMs: 8000,
        headers: { 'User-Agent': `FGC-Open-Scorebars/${APP_VERSION}` }
      });
      if (!fetched.ok || !fetched.buffer) {
        const stCode = fetched.status === 403 ? 403 : (fetched.status === 413 ? 413 : 404);
        res.writeHead(stCode, { 'X-Content-Type-Options': 'nosniff' });
        return res.end(fetched.error || 'Avatar unavailable');
      }
      const ct = (fetched.headers?.get('content-type') || 'image/jpeg').split(';')[0].trim().toLowerCase();
      if (!ct.startsWith('image/')) {
        res.writeHead(415, { 'X-Content-Type-Options': 'nosniff' });
        return res.end('Not an image');
      }
      const buf = fetched.buffer;
      if (buf.length < 12) {
        res.writeHead(404, { 'X-Content-Type-Options': 'nosniff' });
        return res.end('Avatar unavailable');
      }
      const hdrs = {
        'Content-Type': ct,
        'Cache-Control': 'public, max-age=86400',
        'X-Content-Type-Options': 'nosniff'
      };
      if (ct.includes('svg')) {
        hdrs['Content-Security-Policy'] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
      }
      res.writeHead(200, hdrs);
      return res.end(buf);
    } catch {
      res.writeHead(404);
      return res.end('Avatar error');
    }
  }

  // --- API: Global Custom PC Fonts (Upload .ttf/.otf/.woff/.woff2 OR Register System Font) ---
  if (pathname === '/api/fonts') {
    if (req.method === 'GET') {
      return sendJson(res, 200, fontsDb);
    }
    if (req.method === 'POST') {
      try {
        const body = await readBody(req, 16 * 1024 * 1024);
        const action = String(body.action || 'upload').toLowerCase();
        if (action === 'delete' && body.id) {
          const id = String(body.id);
          const target = fontsDb.find(f => f.id === id);
          if (target && target.kind === 'file' && target.file) {
            const fp = path.join(FONTS_DIR, path.basename(target.file));
            if (fs.existsSync(fp)) { try { fs.unlinkSync(fp); } catch { } }
          }
          fontsDb = fontsDb.filter(f => f.id !== id);
          writeJsonAtomic(FONTS_FILE, fontsDb);
          broadcastFonts();
          return sendJson(res, 200, { ok: true, fonts: fontsDb });
        }
        if (action === 'add-system') {
          const family = String(body.family || body.name || '').trim().slice(0, 80);
          if (!family) throw new Error('Font family name is required');
          const name = String(body.name || family).trim().slice(0, 60);
          const slug = 'sys-' + family.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
          const id = slug || `sys-${Date.now()}`;
          const entry = { id, name, kind: 'system', family, addedAt: Date.now() };
          const idx = fontsDb.findIndex(f => f.id === id || (f.kind === 'system' && f.family.toLowerCase() === family.toLowerCase()));
          if (idx >= 0) fontsDb[idx] = entry;
          else fontsDb.unshift(entry);
          fontsDb = fontsDb.slice(0, 80);
          writeJsonAtomic(FONTS_FILE, fontsDb);
          broadcastFonts();
          return sendJson(res, 200, { ok: true, font: entry, fonts: fontsDb });
        }
        // Default: upload font file (.ttf, .otf, .woff, .woff2) with magic-byte validation!
        const rawFilename = String(body.filename || 'custom-font.ttf').trim();
        const ext = path.extname(rawFilename).toLowerCase();
        const fmtMap = { '.ttf': 'truetype', '.otf': 'opentype', '.woff': 'woff', '.woff2': 'woff2' };
        if (!fmtMap[ext]) throw new Error('Supported font formats: .ttf, .otf, .woff, .woff2');
        const rawData = String(body.dataUrl || body.base64 || '');
        const commaIdx = rawData.indexOf(',');
        const b64 = commaIdx >= 0 ? rawData.slice(commaIdx + 1) : rawData;
        if (!b64) throw new Error('Missing font file data');
        const buf = Buffer.from(b64, 'base64');
        if (buf.length < 32 || buf.length > 11 * 1024 * 1024) {
          throw new Error('Font file must be between 32 bytes and 11 MB');
        }
        const sig4 = buf.subarray(0, 4).toString('ascii');
        const isValidFontSig =
          (ext === '.woff' && sig4 === 'wOFF') ||
          (ext === '.woff2' && sig4 === 'wOF2') ||
          ((ext === '.ttf' || ext === '.otf') && (
            (buf[0] === 0x00 && buf[1] === 0x01 && buf[2] === 0x00 && buf[3] === 0x00) ||
            sig4 === 'OTTO' || sig4 === 'true' || sig4 === 'ttcf'
          ));
        if (!isValidFontSig) {
          throw new Error(`File signature does not match a valid ${ext.toUpperCase()} font.`);
        }
        const baseClean = path.basename(rawFilename, ext).replace(/[_-]+/g, ' ').trim();
        const displayName = String(body.name || baseClean || 'Custom Font').trim().slice(0, 60);
        const slug = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 42) || `font-${Date.now()}`;
        const fileName = `${slug}${ext}`;
        fs.mkdirSync(FONTS_DIR, { recursive: true });
        fs.writeFileSync(path.join(FONTS_DIR, fileName), buf);
        const entry = {
          id: slug,
          name: displayName,
          kind: 'file',
          file: fileName,
          url: `/media/fonts/${encodeURIComponent(fileName)}`,
          format: fmtMap[ext],
          sizeBytes: buf.length,
          addedAt: Date.now()
        };
        const idx = fontsDb.findIndex(f => f.id === slug);
        if (idx >= 0) fontsDb[idx] = entry;
        else fontsDb.unshift(entry);
        fontsDb = fontsDb.slice(0, 80);
        writeJsonAtomic(FONTS_FILE, fontsDb);
        broadcastFonts();
        return sendJson(res, 200, { ok: true, font: entry, fonts: fontsDb });
      } catch (err) {
        return sendBodyError(res, err);
      }
    }
  }

  // --- Local Uploaded Font Serving (/media/fonts/filename) ---
  const fontMediaMatch = pathname.match(/^\/media\/fonts\/(.+)$/);
  if (fontMediaMatch && req.method === 'GET') {
    let decoded = '';
    try { decoded = decodeURIComponent(fontMediaMatch[1]); } catch { res.writeHead(400); return res.end('Bad URL'); }
    const safeName = path.basename(decoded);
    const resolvedFontsDir = path.resolve(FONTS_DIR);
    const fp = path.resolve(resolvedFontsDir, safeName);
    const ext = path.extname(fp).toLowerCase();
    if (!safeName || safeName !== decoded || !fp.startsWith(resolvedFontsDir + path.sep) || !['.ttf', '.otf', '.woff', '.woff2'].includes(ext) || !fs.existsSync(fp)) {
      res.writeHead(404);
      return res.end('Font not found');
    }
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff'
    });
    return fs.createReadStream(fp).pipe(res);
  }

  // --- API: Broadcast Audio & Custom SFX Library (Phase 5 — OBS-Safe) ---
  if (pathname === '/api/sfx') {
    if (req.method === 'GET') {
      return sendJson(res, 200, {
        custom: sfxMgr.listCustomSfx(),
        audio: currentState.audio
      });
    }
    if (req.method === 'POST') {
      try {
        const body = await readBody(req, 10 * 1024 * 1024);
        const action = String(body.action || 'upload').toLowerCase();
        if (action === 'delete' && body.id) {
          const ok = sfxMgr.deleteCustomSfx(body.id);
          broadcastSfx();
          return sendJson(res, 200, { ok, custom: sfxMgr.listCustomSfx() });
        }
        if (action === 'rename' && body.id) {
          const item = sfxMgr.renameCustomSfx(body.id, body.name);
          broadcastSfx();
          return sendJson(res, 200, { ok: true, item, custom: sfxMgr.listCustomSfx() });
        }
        const item = sfxMgr.saveUploadedSfx({
          filename: body.filename,
          name: body.name,
          dataUrl: body.dataUrl,
          base64: body.base64,
          category: body.category
        });
        broadcastSfx();
        return sendJson(res, 200, { ok: true, item, custom: sfxMgr.listCustomSfx() });
      } catch (err) {
        return sendJson(res, 400, { error: err.message });
      }
    }
  }

  if (pathname === '/api/audio/trigger' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const ev = sfxMgr.createManualTrigger({
        eventType: body.eventType,
        side: body.side,
        playerName: body.playerName,
        target: body.target,
        sound: body.sound,
        volume: body.volume,
        presetId: body.presetId || currentState.theme
      });
      broadcastAudio(ev);
      return sendJson(res, 200, { ok: true, event: ev });
    } catch (err) {
      return sendJson(res, 400, { error: err.message });
    }
  }

  // --- Local Uploaded SFX Audio Streaming (/media/sfx/filename with HTTP 206 Byte-Range support!) ---
  const sfxMediaMatch = pathname.match(/^\/media\/sfx\/(.+)$/);
  if (sfxMediaMatch && req.method === 'GET') {
    return sfxMgr.serveSfxMedia(req, res, sfxMediaMatch[1]);
  }

  // --- API: Custom Overlays Platform v3.0 (CRUD, Assets, .fgcpack.zip, Photoshop .jsx) ---
  if (pathname === '/api/custom-overlays' && req.method === 'GET') {
    try {
      const scope = urlObj.searchParams.get('scope') || '';
      return sendJson(res, 200, { ok: true, overlays: customOvMgr.list(scope) });
    } catch (err) {
      return sendJson(res, 500, { error: err.message });
    }
  }

  if (pathname === '/api/custom-overlays' && req.method === 'POST') {
    try {
      const body = await readBody(req, 4 * 1024 * 1024);
      const ov = customOvMgr.create({
        name: body.name,
        template: body.template || 'pro-split',
        targetGame: body.targetGame || 'tekken8',
        manifest: body.manifest || null
      });
      broadcastCustomOverlays();
      return sendJson(res, 201, { ok: true, overlay: ov });
    } catch (err) {
      return sendBodyError(res, err);
    }
  }

  if (pathname === '/api/custom-overlays/import' && req.method === 'POST') {
    try {
      const ct = String(req.headers['content-type'] || '').toLowerCase();
      let zipBuf;
      if (ct.includes('application/json')) {
        const body = await readBody(req, 62 * 1024 * 1024);
        const m = String(body.dataUrl || body.base64 || '').match(/^(?:data:[^;]+;base64,)?(.+)$/i);
        if (!m) throw new Error('Missing ZIP base64 payload.');
        zipBuf = Buffer.from(m[1], 'base64');
      } else {
        zipBuf = await readRawBuffer(req, 48 * 1024 * 1024);
      }
      const out = customOvMgr.importPackZip(zipBuf);
      broadcastCustomOverlays();
      return sendJson(res, 201, out);
    } catch (err) {
      return sendBodyError(res, err);
    }
  }

  if (pathname === '/api/custom-overlays/photoshop-script' && req.method === 'GET') {
    const jsxPath = path.join(ROOT_DIR, 'docs', 'photoshop', 'Export_to_FGC_Scorebars.jsx');
    if (!fs.existsSync(jsxPath)) {
      res.writeHead(404);
      return res.end('Photoshop script not found');
    }
    res.writeHead(200, {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Export_to_FGC_Scorebars.jsx"',
      'Access-Control-Allow-Origin': '*'
    });
    return fs.createReadStream(jsxPath).pipe(res);
  }

  const coMatch = pathname.match(/^\/api\/custom-overlays\/([a-zA-Z0-9_-]+)(?:\/([a-z-]+))?$/);
  if (coMatch) {
    const coId = coMatch[1];
    const action = coMatch[2] || '';
    if (!isCustomOverlayId(coId)) return sendJson(res, 400, { error: 'Invalid custom overlay ID' });

    if (!action && req.method === 'GET') {
      const ov = customOvMgr.get(coId);
      if (!ov) return sendJson(res, 404, { error: 'Custom overlay not found' });
      return sendJson(res, 200, { ok: true, overlay: ov });
    }
    if ((action === 'update' || !action) && (req.method === 'POST' || req.method === 'PUT')) {
      try {
        const body = await readBody(req, 4 * 1024 * 1024);
        const ov = customOvMgr.update(coId, body.manifest || body);
        broadcastCustomOverlays();
        return sendJson(res, 200, { ok: true, overlay: ov });
      } catch (err) {
        return sendBodyError(res, err);
      }
    }
    if (action === 'duplicate' && req.method === 'POST') {
      try {
        const body = await readBody(req).catch(() => ({}));
        const ov = customOvMgr.duplicate(coId, body.name || '');
        broadcastCustomOverlays();
        return sendJson(res, 201, { ok: true, overlay: ov });
      } catch (err) {
        return sendBodyError(res, err);
      }
    }
    if ((action === 'delete' && req.method === 'POST') || (!action && req.method === 'DELETE')) {
      try {
        const out = customOvMgr.remove(coId);
        if (currentState.theme === coId) {
          currentState = deepMergeState(currentState, { theme: 't8-native-hud', _cid: '' });
          writeJsonAtomic(STATE_FILE, currentState, { keepBackup: true });
          broadcastState();
        }
        broadcastCustomOverlays();
        return sendJson(res, 200, out);
      } catch (err) {
        return sendBodyError(res, err);
      }
    }
    if (action === 'upload-asset' && req.method === 'POST') {
      try {
        const body = await readBody(req, 26 * 1024 * 1024);
        const out = customOvMgr.uploadAsset(coId, {
          filename: body.filename || 'layer.png',
          dataUrl: body.dataUrl || '',
          isPreview: Boolean(body.isPreview)
        });
        broadcastCustomOverlays();
        return sendJson(res, 200, out);
      } catch (err) {
        return sendBodyError(res, err);
      }
    }
    if (action === 'delete-asset' && req.method === 'POST') {
      try {
        const body = await readBody(req);
        const out = customOvMgr.deleteAsset(coId, body.relPath || '');
        broadcastCustomOverlays();
        return sendJson(res, 200, out);
      } catch (err) {
        return sendBodyError(res, err);
      }
    }
    if (action === 'export' && req.method === 'GET') {
      try {
        const { filename, buffer } = customOvMgr.exportPackZip(coId);
        res.writeHead(200, {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="${filename}"`,
          'Content-Length': buffer.length,
          'Access-Control-Allow-Origin': '*'
        });
        return res.end(buffer);
      } catch (err) {
        return sendJson(res, 404, { error: err.message });
      }
    }
  }

  // --- Custom Overlay Media Serving (/media/custom-overlays/<id>/<relPath> with HTTP 206 Range for WebM!) ---
  const coMediaMatch = pathname.match(/^\/media\/custom-overlays\/([a-zA-Z0-9_-]+)\/(.+)$/);
  if (coMediaMatch && req.method === 'GET') {
    let relDecoded = '';
    try { relDecoded = decodeURIComponent(coMediaMatch[2]); } catch { res.writeHead(400); return res.end('Bad URL'); }
    const resolved = customOvMgr.resolveMediaFile(coMediaMatch[1], relDecoded);
    if (!resolved) {
      res.writeHead(404);
      return res.end('Custom overlay media not found');
    }
    const stat = fs.statSync(resolved.fp);
    const hdrs = {
      'Content-Type': resolved.mime,
      'Access-Control-Allow-Origin': '*',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    };
    if (resolved.ext === '.svg') {
      hdrs['Content-Security-Policy'] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
    }
    const range = req.headers.range;
    if (range && resolved.ext === '.webm') {
      const m = range.match(/bytes=(\d*)-(\d*)/);
      const start = m && m[1] ? Number(m[1]) : 0;
      const end = m && m[2] ? Math.min(Number(m[2]), stat.size - 1) : (stat.size - 1);
      if (start >= stat.size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
        return res.end();
      }
      res.writeHead(206, {
        ...hdrs,
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Content-Length': end - start + 1
      });
      return fs.createReadStream(resolved.fp, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...hdrs, 'Content-Length': stat.size });
    return fs.createReadStream(resolved.fp).pipe(res);
  }

  // --- Local Uploaded Media Serving (/media/avatars|branding|custom|vs-art/filename) ---
  const mediaMatch = pathname.match(/^\/media\/(avatars|branding|custom|vs-art)\/(.+)$/);
  if (mediaMatch && req.method === 'GET') {
    const fp = assets.resolveMediaFile(mediaMatch[1], mediaMatch[2]);
    if (!fp) {
      res.writeHead(404);
      return res.end('Media not found');
    }
    const ext = path.extname(fp).toLowerCase();
    const hdrs = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=86400',
      'X-Content-Type-Options': 'nosniff'
    };
    if (ext === '.svg') {
      hdrs['Content-Security-Policy'] = "sandbox; default-src 'none'; style-src 'unsafe-inline'";
    }
    res.writeHead(200, hdrs);
    return fs.createReadStream(fp).pipe(res);
  }

  // --- API: Version Check & 1-Click Data-Safe Auto-Updater (GitHub Releases) ---
  if (pathname === '/api/update/check' && req.method === 'GET') {
    const force = urlObj.searchParams.get('force') === '1';
    const info = await checkGithubUpdate(force);
    return sendJson(res, 200, info);
  }

  if (pathname === '/api/update/apply' && req.method === 'POST') {
    try {
      const info = await checkGithubUpdate(true);
      if (info.status === 'offline') {
        throw new Error('No internet connection to reach GitHub Releases');
      }
      if (info.status !== 'update-available') {
        return sendJson(res, 200, {
          ok: true,
          alreadyUpToDate: true,
          previousVersion: APP_VERSION,
          updatedTo: APP_VERSION,
          filesUpdated: 0,
          canAutoRestart: true
        });
      }
      if (!info.downloadUrl) {
        throw new Error('No downloadable release package found on GitHub');
      }
      const result = await applySafeUpdate(info.downloadUrl);
      updateCache = null;
      return sendJson(res, 200, {
        ok: true,
        previousVersion: APP_VERSION,
        updatedTo: info.latestVersion,
        filesUpdated: result.filesUpdated,
        canAutoRestart: true
      });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err.message });
    }
  }

  if (pathname === '/api/update/restart' && req.method === 'POST') {
    sendJson(res, 200, { ok: true, restarting: true, launcher: process.env.FGC_LAUNCHER === '1' });
    setTimeout(() => {
      for (const [clientRes] of sseSessions) {
        try { clientRes.end(); } catch { }
      }
      sseSessions.clear();
      const finishRestart = () => {
        if (process.env.FGC_LAUNCHER === '1') {
          process.exit(42);
        } else {
          try {
            const childEnv = { ...process.env, FGC_BOOT_DELAY_MS: '650' };
            const child = spawn(process.execPath, [__filename], {
              cwd: ROOT_DIR,
              detached: true,
              stdio: 'ignore',
              env: childEnv
            });
            child.unref();
          } catch { }
          process.exit(0);
        }
      };
      try {
        server.close(finishRestart);
        server.closeAllConnections?.();
      } catch {
        finishRestart();
      }
      setTimeout(finishRestart, 450).unref?.();
    }, 220);
    return;
  }

  // --- API: Pixel-Perfect 1:1 WYSIWYG PNG Export (Scorebar / Results / VS Splash / Brackets) ---
  if (pathname === '/api/export/png' && req.method === 'POST') {
    try {
      if (!findChromiumExecutable()) {
        return sendJson(res, 503, { error: 'NO_BROWSER', message: 'No local Edge/Chrome browser detected for 1:1 PNG capture.' });
      }
      const body = await readBody(req, 4 * 1024 * 1024).catch(() => ({}));
      const target = ['results', 'vs', 'brackets', 'scorebar'].includes(body.target) ? body.target : 'results';
      const mode = String(body.mode || '').trim().toLowerCase();
      const isTbDraftExport = Boolean(body.tbDraft) || (target === 'vs' && mode === 'team-battle');
      // NEVER mutate live OBS state.json when exporting a Team Battle draft (or when skipStateFlush is set)!
      if (!body.skipStateFlush && !isTbDraftExport && body.state && typeof body.state === 'object') {
        currentState = deepMergeState(currentState, body.state);
        writeJsonAtomic(STATE_FILE, currentState, { keepBackup: true });
      }
      let file = 'results.html';
      let stageSelector = '#res-stage';
      let width = 1920;
      let height = 1080;
      let transparent = false;
      let slug = 'fgc-export';
      const qs = new URLSearchParams({ export: '1' });

      if (target === 'scorebar') {
        file = 'index.html';
        stageSelector = '#stage';
        width = 1920;
        height = 1080;
        const rawBg = String(body.bg || mode || 't8').trim().toLowerCase();
        const allowedBgs = ['t8', 'sf6', '2xko', 'ffcotw', 'ssbu', 'avatar', 'mk1', 'green'];
        if (allowedBgs.includes(rawBg)) {
          qs.set('preview', rawBg);
          transparent = false;
        } else {
          // 'checker' / 'transparent' -> real 1080p RGBA alpha PNG without checkerboard squares
          transparent = true;
        }
        if (body.guides) qs.set('guides', '1');
        if (isTbDraftExport) {
          qs.set('tbDraft', '1');
          const tbNow = tbMgr.getState();
          const aSlug = String(tbNow?.teamA?.abbr || tbNow?.teamA?.name || 'teama').toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const bSlug = String(tbNow?.teamB?.abbr || tbNow?.teamB?.name || 'teamb').toLowerCase().replace(/[^a-z0-9]+/g, '-');
          slug = `scorebar-team-battle-${aSlug}-vs-${bSlug}`.slice(0, 72);
        } else {
          const themeSlug = String(currentState.theme || 'scorebar').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'scorebar';
          const p1Slug = String(currentState.p1?.name || 'p1').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const p2Slug = String(currentState.p2?.name || 'p2').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          slug = `scorebar-${themeSlug}${p1Slug && p2Slug ? `-${p1Slug}-vs-${p2Slug}` : ''}`.slice(0, 72);
        }
      } else if (target === 'results') {
        file = 'results.html';
        stageSelector = '#res-stage';
        const r = currentState.results || {};
        const effMode = mode || r.viewMode || 'normal';
        const isVert = effMode === 'normal' && r.aspect === '4:5';
        width = isVert ? 1080 : 1920;
        height = isVert ? 1350 : 1080;
        transparent = r.bgMode === 'transparent';
        slug = String(r.title || 'top8-results').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-|-$/g, '') || 'top8-results';
      } else if (target === 'vs') {
        file = 'vs.html';
        stageSelector = '#vs-stage';
        const v = currentState.vs || {};
        const effMode = mode || v.viewMode || '1v1';
        if (effMode === 'team-battle') {
          qs.set('tbDraft', '1');
          const tbNow = tbMgr.getState();
          transparent = tbNow?.style?.vsBgMode === 'transparent';
          const aSlug = String(tbNow?.teamA?.abbr || tbNow?.teamA?.name || 'teama').toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const bSlug = String(tbNow?.teamB?.abbr || tbNow?.teamB?.name || 'teamb').toLowerCase().replace(/[^a-z0-9]+/g, '-');
          const subSlug = tbNow?.style?.vsSubMode === 'active-match' ? 'active-match' : 'overview';
          slug = `vs-team-battle-${aSlug}-vs-${bSlug}-${subSlug}`.slice(0, 76);
        } else if (effMode === 'history') {
          const hvBg = Number(v.historyView?.bgOpacity ?? 88);
          transparent = hvBg === 0 || v.bgMode === 'transparent';
          slug = `vs-history-${(currentState.p1?.name || 'p1')}-vs-${(currentState.p2?.name || 'p2')}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
        } else {
          transparent = effMode === '1v1' && v.bgMode === 'transparent';
          slug = effMode === '1v1'
            ? `vs-${(currentState.p1?.name || 'p1')}-vs-${(currentState.p2?.name || 'p2')}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-')
            : `vs-${effMode}`;
        }
      } else if (target === 'brackets') {
        file = 'brackets.html';
        stageSelector = '#bks-stage';
        const b = currentState.brackets || {};
        const effMode = mode || b.mode || 'top8-de';
        transparent = b.bgMode === 'transparent';
        slug = `brackets-${effMode}`;
      }

      if (mode && target !== 'scorebar') qs.set('mode', mode);
      const url = `http://127.0.0.1:${PORT}/${file}?${qs.toString()}`;
      const pngBuf = await captureOverlayPng({ url, width, height, transparent, stageSelector });
      res.writeHead(200, {
        'Content-Type': 'image/png',
        'Content-Length': pngBuf.length,
        'Content-Disposition': `attachment; filename="${slug}.png"`,
        'Cache-Control': 'no-store'
      });
      return res.end(pngBuf);
    } catch (err) {
      const code = err?.code === 'NO_BROWSER' ? 503 : 500;
      return sendJson(res, code, { error: err?.code || 'EXPORT_FAILED', message: err?.message || 'PNG export failed' });
    }
  }

  // --- API: Team Battle Shared Competition Engine (Real-Time Live OBS Sync!) ---
  const syncTeamBattleLive = ({ syncPlayers = false, resetScorebarFt = false, forceScorebarMode = null, forceVsMode = null } = {}) => {
    const snap = tbMgr.buildLiveOverlaySnapshot();
    const now = Date.now();
    const nextSbMode = (forceScorebarMode === 'team-battle' || forceScorebarMode === 'normal')
      ? forceScorebarMode
      : currentState.scorebarMode;
    const patch = {
      scorebarMode: nextSbMode,
      teamBattleLive: {
        ...(currentState.teamBattleLive || {}),
        scorebar: snap,
        vs: snap,
        scorebarPublishedAt: now,
        vsPublishedAt: now
      }
    };
    if (forceVsMode === '1v1' || forceVsMode === 'matchup-2x2' || forceVsMode === 'team-battle') {
      patch.vs = { viewMode: forceVsMode };
    }
    if (nextSbMode === 'team-battle' && syncPlayers) {
      const pA = snap.activePlayerA || {};
      const pB = snap.activePlayerB || {};
      patch.round = snap.currentMatch?.roundLabel || `MATCH ${snap.currentMatch?.matchNumber || 1}`;
      patch.format = snap.currentMatch?.format || snap.rules?.matchFormat || 'FT3';
      patch.tournament = snap.title || currentState.tournament;
      patch.p1 = {
        name: pA.name || 'PLAYER A',
        sponsor: pA.sponsor !== undefined ? pA.sponsor : '',
        score: Number(snap.currentMatch?.scoreA || 0),
        flag: pA.flag || snap.teamA?.flag || '',
        region: pA.region || snap.teamA?.region || '',
        character: pA.character || '',
        avatar: pA.avatar || '',
        bracket: ''
      };
      patch.p2 = {
        name: pB.name || 'PLAYER B',
        sponsor: pB.sponsor !== undefined ? pB.sponsor : '',
        score: Number(snap.currentMatch?.scoreB || 0),
        flag: pB.flag || snap.teamB?.flag || '',
        region: pB.region || snap.teamB?.region || '',
        character: pB.character || '',
        avatar: pB.avatar || '',
        bracket: ''
      };
    } else if (nextSbMode === 'team-battle' && resetScorebarFt) {
      patch.p1 = { score: 0 };
      patch.p2 = { score: 0 };
    }
    currentState = deepMergeState(currentState, patch);
    currentState._cid = '';
    currentState._seq = 0;
    writeJsonAtomic(STATE_FILE, currentState, { keepBackup: true });
    broadcastState();
    return currentState;
  };

  if (pathname === '/api/team-battle' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, teamBattle: tbMgr.getState() });
  }

  if (pathname === '/api/team-battle/snapshot' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, snapshot: tbMgr.buildLiveOverlaySnapshot() });
  }

  if (pathname === '/api/team-battle/update' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.updateConfig(body || {});
      broadcastTeamBattle();
      const hasMatchTouch = Boolean(body?.currentMatch || body?.teamA || body?.teamB || body?.title || body?.rules);
      const liveSt = syncTeamBattleLive({
        syncPlayers: hasMatchTouch,
        forceScorebarMode: body?.liveScorebarMode || null,
        forceVsMode: body?.liveVsMode || null
      });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Team Battle update failed' });
    }
  }

  if (pathname === '/api/team-battle/roster/add' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const resAdd = tbMgr.addPlayer(body?.teamKey, body?.player || body || {});
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, player: resAdd.player, teamBattle: resAdd.state, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Add player failed' });
    }
  }

  if (pathname === '/api/team-battle/roster/update' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.updatePlayer(body?.teamKey, body?.playerId, body?.patch || {});
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Update player failed' });
    }
  }

  if (pathname === '/api/team-battle/roster/remove' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.removePlayer(body?.teamKey, body?.playerId);
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Remove player failed' });
    }
  }

  if (pathname === '/api/team-battle/roster/reorder' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.reorderPlayer(body?.teamKey, body?.playerId, body?.direction ?? body?.index);
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Reorder player failed' });
    }
  }

  if (pathname === '/api/team-battle/roster/substitute' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const resSub = tbMgr.substitutePlayer(body?.teamKey, body?.outPlayerId, body?.player || {});
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, player: resSub.player, teamBattle: resSub.state, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Substitute player failed' });
    }
  }

  if (pathname === '/api/team-battle/match/select' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.selectMatchup(body || {});
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Select matchup failed' });
    }
  }

  if (pathname === '/api/team-battle/match/advance-next' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.advanceToNextMatch({
        playerAId: body?.playerAId || '',
        playerBId: body?.playerBId || ''
      });
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      const vsAdvPatch = {};
      if (currentState?.vs?.nextMatch?.manualOverride) vsAdvPatch.nextMatch = null;
      if (body?.switchVsToLive && currentState?.vs?.source === 'next') vsAdvPatch.source = 'current';
      if (Object.keys(vsAdvPatch).length) {
        currentState = deepMergeState(currentState, { vs: vsAdvPatch });
        currentState._cid = '';
        currentState._seq = 0;
        scheduleStatePersist();
        broadcastState();
      }
      return sendJson(res, 200, { ok: true, teamBattle: next, state: currentState });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Advance to next match failed' });
    }
  }

  if (pathname === '/api/team-battle/score' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const teamKey = body?.teamKey === 'teamB' ? 'teamB' : 'teamA';
      const delta = Number(body?.delta ?? 1);
      const resetFt = body?.resetFt !== false;
      const resAdj = tbMgr.adjustTeamScore(teamKey, delta, {
        resetFt,
        liveP1Name: currentState.p1?.name || '',
        liveP2Name: currentState.p2?.name || ''
      });
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({
        syncPlayers: false,
        resetScorebarFt: delta > 0 && resetFt && resAdj.hadFtScore
      });
      return sendJson(res, 200, { ok: true, teamBattle: resAdj.state, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Team score update failed' });
    }
  }

  if (pathname === '/api/team-battle/roster/next' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.cycleActivePlayer(body?.teamKey);
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Next player failed' });
    }
  }

  if (pathname === '/api/team-battle/record' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const result = tbMgr.recordMatchResult(body || {});
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, {
        ok: true,
        record: result.record,
        duplicateUpdated: Boolean(result.duplicateUpdated),
        teamBattle: result.state,
        state: liveSt
      });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Record match result failed' });
    }
  }

  if (pathname === '/api/team-battle/history/update' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.updateHistoryRecord(body?.matchId, body?.patch || {});
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Update history record failed' });
    }
  }

  if (pathname === '/api/team-battle/history/delete' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.deleteHistoryRecord(body?.matchId);
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Delete history record failed' });
    }
  }

  if (pathname === '/api/team-battle/history/load' && req.method === 'POST') {
    try {
      const body = await readBody(req);
      const next = tbMgr.loadHistoryMatchToCurrent(body?.matchId);
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Load match failed' });
    }
  }

  if (pathname === '/api/team-battle/demo' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const next = tbMgr.loadPreset(body?.preset || 'esp-fra');
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Demo preset failed' });
    }
  }

  if (pathname === '/api/team-battle/reset' && req.method === 'POST') {
    try {
      const next = tbMgr.resetScoresAndHistory();
      broadcastTeamBattle();
      const liveSt = syncTeamBattleLive({ syncPlayers: true });
      return sendJson(res, 200, { ok: true, teamBattle: next, state: liveSt });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Reset failed' });
    }
  }

  if (pathname === '/api/team-battle/publish' && req.method === 'POST') {
    try {
      const body = await readBody(req).catch(() => ({}));
      const target = ['scorebar', 'vs', 'both'].includes(body?.target) ? body.target : 'both';
      if (body?.vsSubMode === 'overview' || body?.vsSubMode === 'active-match') {
        tbMgr.updateConfig({ style: { vsSubMode: body.vsSubMode } });
        broadcastTeamBattle();
      }
      const snap = tbMgr.buildLiveOverlaySnapshot();
      const now = Date.now();
      const patch = {
        teamBattleLive: {},
        lastEvent: { type: 'teambattle-publish', side: null, ts: now }
      };

      if (body?.exitScorebarMode) {
        patch.scorebarMode = 'normal';
      } else if (target === 'scorebar' || target === 'both') {
        const pA = snap.activePlayerA || {};
        const pB = snap.activePlayerB || {};
        patch.scorebarMode = 'team-battle';
        patch.round = snap.currentMatch?.roundLabel || `MATCH ${snap.currentMatch?.matchNumber || 1}`;
        patch.format = snap.currentMatch?.format || snap.rules?.matchFormat || 'FT3';
        patch.tournament = snap.title || currentState.tournament;
        patch.p1 = {
          name: pA.name || 'PLAYER A',
          sponsor: pA.sponsor !== undefined ? pA.sponsor : '',
          score: Number(snap.currentMatch?.scoreA || 0),
          flag: pA.flag || snap.teamA?.flag || '',
          region: pA.region || snap.teamA?.region || '',
          character: pA.character || '',
          avatar: pA.avatar || '',
          bracket: ''
        };
        patch.p2 = {
          name: pB.name || 'PLAYER B',
          sponsor: pB.sponsor !== undefined ? pB.sponsor : '',
          score: Number(snap.currentMatch?.scoreB || 0),
          flag: pB.flag || snap.teamB?.flag || '',
          region: pB.region || snap.teamB?.region || '',
          character: pB.character || '',
          avatar: pB.avatar || '',
          bracket: ''
        };
        patch.teamBattleLive.scorebar = snap;
        patch.teamBattleLive.scorebarPublishedAt = now;
      }

      if (body?.exitVsMode === '1v1' || body?.exitVsMode === 'matchup-2x2') {
        patch.vs = { viewMode: body.exitVsMode };
      } else if (target === 'vs' || target === 'both') {
        patch.vs = { viewMode: 'team-battle' };
        patch.teamBattleLive.vs = snap;
        patch.teamBattleLive.vsPublishedAt = now;
      }

      currentState = deepMergeState(currentState, patch);
      currentState._cid = '';
      currentState._seq = 0;
      writeJsonAtomic(STATE_FILE, currentState, { keepBackup: true });
      broadcastState();
      return sendJson(res, 200, { ok: true, target, state: currentState, teamBattle: tbMgr.getState() });
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: err?.message || 'Publish Team Battle failed' });
    }
  }

  // --- API: Auto-discover installed UI & Tutorial locales (app/web/js/panel/locales/*.js) ---
  if (pathname === '/api/locales' && req.method === 'GET') {
    const locDir = path.join(WEB_DIR, 'js', 'panel', 'locales');
    const locales = [];
    const tutorials = [];
    try {
      if (fs.existsSync(locDir)) {
        for (const ent of fs.readdirSync(locDir, { withFileTypes: true })) {
          if (!ent.isFile() || !/^[a-z0-9._-]+\.js$/i.test(ent.name)) continue;
          if (/^tutorial-/i.test(ent.name)) {
            tutorials.push({ code: ent.name.replace(/^tutorial-/i, '').replace(/\.js$/i, ''), script: `js/panel/locales/${ent.name}` });
          } else {
            locales.push({ code: ent.name.replace(/\.js$/i, ''), script: `js/panel/locales/${ent.name}` });
          }
        }
      }
    } catch {}
    return sendJson(res, 200, { locales, tutorials });
  }

  // --- API: One-Time Welcome / Update & Optional Ko-fi Support Status (persisted in data/ui-prefs.json) ---
  const getWelcomeSupportPayload = () => {
    const seenVersion = String(uiPrefs.welcomeSupportSeenVersion || '').trim();
    const currentVersion = APP_VERSION;
    if (seenVersion === currentVersion) {
      return {
        currentVersion,
        seenVersion,
        shouldShow: false,
        variant: 'none',
        kofiUrl: KOFI_URL
      };
    }
    const hasPriorUsage = Boolean(
      seenVersion ||
      HAD_EXISTING_USER_DATA_AT_BOOT ||
      (Array.isArray(playersDb) && playersDb.length > 0) ||
      (Array.isArray(presetsDb) && presetsDb.length > 0) ||
      (Array.isArray(historyDb) && historyDb.length > 0) ||
      Boolean(tournamentSyncStore?.data)
    );
    return {
      currentVersion,
      seenVersion,
      shouldShow: true,
      variant: hasPriorUsage ? 'update' : 'install',
      kofiUrl: KOFI_URL
    };
  };

  if (pathname === '/api/welcome-support' && req.method === 'GET') {
    return sendJson(res, 200, getWelcomeSupportPayload());
  }

  if (pathname === '/api/welcome-support/ack' && req.method === 'POST') {
    const body = await readBody(req).catch(() => ({}));
    const ackVer = String(body?.version || APP_VERSION).trim().slice(0, 32) || APP_VERSION;
    uiPrefs = {
      ...uiPrefs,
      welcomeSupportSeenVersion: ackVer,
      welcomeSupportSeenAt: Date.now()
    };
    try {
      writeJsonAtomic(UI_PREFS_FILE, uiPrefs, { keepBackup: true });
    } catch (err) {
      console.error('[WARN] Failed persisting ui-prefs.json:', err.message);
    }
    const payload = getWelcomeSupportPayload();
    const sseMsg = `event: welcome-support\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const [clientRes, sess] of sseSessions.entries()) {
      if (sess?.client === 'panel' && !clientRes.writableEnded && !clientRes.destroyed) {
        try { clientRes.write(sseMsg); } catch {}
      }
    }
    return sendJson(res, 200, payload);
  }

  // --- API: Server Info (URLs, LAN IPs, live session counts & capacity, app version) ---
  if (pathname === '/api/info' && req.method === 'GET') {
    const ranked = getRankedNetworkInterfaces();
    const lanIps = getLanIps();
    const sessSnap = getSessionsSnapshot();
    return sendJson(res, 200, {
      version: APP_VERSION,
      schemaVersion: STATE_SCHEMA_VERSION,
      repo: GITHUB_REPO,
      canAutoRestart: true,
      port: PORT,
      uptimeSec: sessSnap.uptimeSec,
      overlayUrl: `http://localhost:${PORT}/`,
      vsOverlayUrl: `http://localhost:${PORT}/vs.html`,
      bracketsOverlayUrl: `http://localhost:${PORT}/brackets`,
      resultsOverlayUrl: `http://localhost:${PORT}/results.html`,
      top8OverlayUrl: `http://localhost:${PORT}/top8`,
      audioHubUrl: `http://localhost:${PORT}/audio.html`,
      panelUrl: `http://localhost:${PORT}/panel.html`,
      lanPanelUrls: lanIps.map(ip => `http://${ip}:${PORT}/panel.html`),
      networkInterfaces: ranked.map(n => ({
        name: n.name,
        ip: n.ip,
        kind: n.kind,
        url: `http://${n.ip}:${PORT}/panel.html`
      })),
      connectedClients: sessSnap.activeClients,
      maxClients: MAX_SSE_CLIENTS,
      sessionsBreakdown: sessSnap.breakdown
    });
  }

  // --- Static file serving (serves ONLY app/web/ and assets/; blocks /data/, /server/, dotfiles, /.git/, *.mjs & escapes!) ---
  let relPath =
    pathname === '/' ? '/index.html' :
      pathname === '/panel' ? '/panel.html' :
        pathname === '/dock' ? '/dock.html' :
          pathname === '/vs' ? '/vs.html' :
            pathname === '/brackets' ? '/brackets.html' :
              pathname === '/audio' ? '/audio.html' :
                (pathname === '/results' || pathname === '/top8') ? '/results.html' : pathname;
  try {
    relPath = decodeURIComponent(relPath);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Bad URL');
  }
  if (relPath.includes('\0') || relPath.includes('..')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }
  const safePath = path.normalize(relPath).replace(/^[/\\]+/, '');
  const segs = safePath.split(/[/\\]+/).filter(Boolean);
  const firstSeg = (segs[0] || '').toLowerCase();
  if (
    !safePath ||
    firstSeg === 'data' ||
    firstSeg === 'server' ||
    firstSeg === '.git' ||
    firstSeg === 'node_modules' ||
    segs.some(s => s.startsWith('.')) ||
    /\.mjs$/i.test(safePath)
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }
  let resolvedBase;
  let fullPath;
  if (firstSeg === 'assets') {
    const assetRel = segs.slice(1).join(path.sep);
    if (!assetRel) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Forbidden');
    }
    resolvedBase = path.resolve(ASSETS_STATIC_DIR);
    fullPath = path.resolve(resolvedBase, assetRel);
  } else {
    resolvedBase = path.resolve(WEB_DIR);
    fullPath = path.resolve(resolvedBase, safePath);
  }

  if (!fullPath.startsWith(resolvedBase + path.sep)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }

  fs.stat(fullPath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404 Not Found');
    }
    const ext = path.extname(fullPath).toLowerCase();
    const etag = `W/"${stats.size}-${Math.floor(stats.mtimeMs)}"`;
    const cacheCtrl = ext === '.html' || ext === '.js' || ext === '.css' ? 'no-cache' : 'public, max-age=3600';
    if (req.headers['if-none-match'] === etag) {
      res.writeHead(304, {
        'ETag': etag,
        'Cache-Control': cacheCtrl
      });
      return res.end();
    }

    const baseHeaders = {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': cacheCtrl,
      'ETag': etag,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer'
    };

    const acceptEnc = String(req.headers['accept-encoding'] || '');
    if (COMPRESSIBLE_EXT.has(ext) && stats.size >= 1024 && /\bgzip\b/i.test(acceptEnc)) {
      const cacheKey = `${fullPath}|${stats.size}|${Math.floor(stats.mtimeMs)}`;
      return getGzippedFile(fullPath, cacheKey, (gzErr, gzBuf) => {
        if (gzErr || !gzBuf) {
          res.writeHead(200, baseHeaders);
          return fs.createReadStream(fullPath).pipe(res);
        }
        res.writeHead(200, {
          ...baseHeaders,
          'Content-Encoding': 'gzip',
          'Vary': 'Accept-Encoding',
          'Content-Length': gzBuf.length
        });
        res.end(gzBuf);
      });
    }

    res.writeHead(200, { ...baseHeaders, 'Content-Length': stats.size });
    fs.createReadStream(fullPath).pipe(res);
  });
});

let serverAutoSyncTimer = null;
function startServerAutoSyncLoop() {
  if (serverAutoSyncTimer || process.env.FGC_DISABLE_AUTOSYNC === '1') return;
  serverAutoSyncTimer = setInterval(() => {
    if (sseSessions.size === 0) return; // Zero network traffic when no overlay or panel is open
    if (integrationsCfg.autoSync === false) return;
    if (activeStartggSyncPromise) return;
    if (Date.now() < startggRateLimitUntil) return;
    const syncedProv = String(tournamentSyncStore?.data?.provider || '').toLowerCase();
    if (!['startgg', 'challonge', 'parrygg'].includes(syncedProv)) return;
    const isBoundLive = currentState.brackets?.dataOrigin === syncedProv
      || currentState.results?.linkedProvider === syncedProv
      || activeTournamentProvider === syncedProv;
    if (!isBoundLive) return;
    const url = syncedProv === 'challonge'
      ? (integrationsCfg.challongeUrl || tournamentSyncStore.data?.tournament?.slug || '')
      : (syncedProv === 'parrygg'
        ? (integrationsCfg.parryggUrl || tournamentSyncStore.data?.tournament?.slug || '')
        : (integrationsCfg.startggUrl || tournamentSyncStore.data?.tournament?.slug || ''));
    if (!url) return;
    if ((syncedProv === 'startgg' || syncedProv === 'challonge') && !getAuthToken(syncedProv)) return;
    const lastTs = Math.max(
      Number(tournamentSyncStore.syncMeta?.lastAttemptAt || 0),
      Number(tournamentSyncStore.syncMeta?.lastSyncAt || 0)
    );
    if (Date.now() - lastTs < 14500) return;

    fetch(`http://127.0.0.1:${PORT}/api/tournament/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: syncedProv, url, token: '__KEEP__', background: true }),
      signal: AbortSignal.timeout(45000)
    }).catch(() => {});
  }, 15000);
  serverAutoSyncTimer.unref?.();
}

function startListening() {
  server.listen(PORT, HOST, () => {
    startServerAutoSyncLoop();
    const ranked = getRankedNetworkInterfaces();
    const primaryLan = ranked.find(n => n.kind === 'lan') || ranked[0];
    console.log('\n=======================================================');
    console.log(`  FGC OPEN SCOREBARS v${APP_VERSION} — LOCAL SERVER RUNNING (0 deps)`);
    console.log('=======================================================');
    console.log(`  Scorebar Overlay (OBS):   http://localhost:${PORT}/`);
    console.log(`  VS Splash Overlay (OBS):  http://localhost:${PORT}/vs.html`);
    console.log(`  Results Overlay (OBS):    http://localhost:${PORT}/results.html`);
    console.log(`  Local Control Panel:      http://localhost:${PORT}/panel.html`);
    if (primaryLan) {
      console.log(`  Mobile / Tablet LAN UI:   http://${primaryLan.ip}:${PORT}/panel.html (${primaryLan.name})`);
    }
    console.log('=======================================================\n');

    // Open Control Panel ONLY after server is actually listening (prevents race/double-reload!)
    if (process.env.FGC_OPEN_BROWSER === '1' && process.env.SCOREBAR_NO_BROWSER !== '1') {
      const panelUrl = `http://localhost:${PORT}/panel.html`;
      try {
        if (process.platform === 'win32') {
          spawn('cmd', ['/c', 'start', '', panelUrl], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
        } else if (process.platform === 'darwin') {
          spawn('open', [panelUrl], { detached: true, stdio: 'ignore' }).unref();
        } else {
          spawn('xdg-open', [panelUrl], { detached: true, stdio: 'ignore' }).unref();
        }
      } catch { }
    }
  });
}

if (process.env.FGC_NO_LISTEN !== '1') {
  const bootDelay = Math.max(0, Math.min(5000, Number(process.env.FGC_BOOT_DELAY_MS || 0) || 0));
  if (bootDelay > 0) setTimeout(startListening, bootDelay);
  else startListening();
}
