// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/* ============================================================================
 * FGC Open Scorebars — German (Deutsch / de · Beta) Interactive Tutorials & Tours
 * Master Source: English (en)
 * Injects .de fields onto FGC_TUTORIAL_CONTENT.MODULES and registers Tour & UI copy.
 * ============================================================================ */
(function () {
  'use strict';

  const DE_MODULES = [
  {
    "id": "workflow",
    "icon": "🎬",
    "shortTitle": "Kompletter Broadcast-Ablauf",
    "badge": "HIER STARTEN · KOMPLETTES PLAYBOOK",
    "title": "Komplettes Turnier- & Broadcast-Playbook (von Start bis Ziel)",
    "summary": "Du weißt nicht genau, wie du deinen Broadcast planen sollst? Folge diesem intuitiven Schritt-für-Schritt-Playbook – vom Öffnen von OBS Studio bis zum Posten deines finalen Top-8-PNGs. Du erfährst, wie Punkte und Match Point funktionieren, wie du flüssig zum nächsten Match wechselst, wie der OBS-Szenen-Rhythmus abläuft und wie du Team Battles, 2v2 Doubles und alle weiteren Möglichkeiten optimal nutzt.",
    "topics": [
      {
        "id": "wf-prep",
        "icon": "🧰",
        "shortTitle": "0. Vorbereitung vor dem Stream",
        "title": "Phase 0 — 15 Minuten vor dem Livestream (stressfreies Setup)",
        "badge": "VOR DEM STREAM",
        "diagram": "liveBroadcastTimeline",
        "what": "Die exakte, einmalige Checkliste, bevor du in OBS Studio auf „Streaming starten“ klickst – damit jedes Design, Charakter-Porträt, jede Flagge, jeder Soundeffekt und jede Turnierliste offline einsatzbereit ist.",
        "purpose": "Trennt die kreative Vorbereitung (Auswahl von Designs, Logos, Schriftarten und Charakter-Packs) sauber vom Live-Betrieb (Punkte mit +1 vergeben, Szenen wechseln, Matches weiterschalten).",
        "steps": [
          "Starte Start_Scorebar.bat (lass das Terminalfenster geöffnet) und prüfe, ob oben rechts „🟢 Lokaler Server OK“ angezeigt wird.",
          "Erstelle in OBS Studio 4–5 saubere 1920×1080-Szenen: (1) Gameplay mit http://localhost:8787/ über der Spielaufnahme (Game Capture), (2) VS Splash mit /vs.html, (3) Brackets/Pools mit /brackets, (4) Endergebnisse mit /top8 und optional (5) Audio-Hub /audio.html. Lass „Quelle deaktivieren, wenn nicht sichtbar“ bei allen Quellen DEAKTIVIERT.",
          "Optionaler Profi-Komfort: Füge http://localhost:8787/dock.html (kompaktes OBS Live Dock, konfigurierbar unter OBS & LAN) oder /panel.html als Benutzerdefiniertes Browser-Dock in OBS hinzu – ODER scanne den QR-Code unter Scorebars → OBS & LAN mit einem Smartphone oder Tablet.",
          "Neu im Bedienfeld? Nutze die Schalter in der oberen Leiste für den Modus ✨ Einfach / Vollständig, den Assistenten 🚀 Schnellstart 60s sowie das Sprachmenü (EN / ES / JA / DE / FR / IT / PT).",
          "Wähle dein Spiel und deine visuelle Identität: Suche dein Scorebar-Design (108 Designs für 10 Spiele inkl. DBFZ, UMvC3 & GGST), dein VS-Splash-Design (54 Designs), dein Bracket-Design (17) und dein Ergebnis-Design (38) aus. Sobald du in Scorebars, VS Splash, Brackets oder Ergebnisse ein Spiel auswählst, werden Charakter-Packs und Spiel-Badges automatisch über alle 4 Overlays hinweg synchronisiert!",
          "Klicke unter Scorebars → 📦 Charakter-Packs (oder VS Splash → Packs) auf „Pack herunterladen“ für dein aktives Spiel, damit alle Charakter-Porträts lokal und offline geladen werden (sofortige Anzeige und null CORS-Probleme).",
          "Speichere deinen kompletten Look mit einem Klick über „★ Meine Presets“ (obere Leiste) → „Broadcast-Pack speichern“ (oder exportiere/importiere JSON-Dateien, um Presets mit der Community zu teilen).",
          "Wenn du Start.gg, Challonge oder Parry.gg nutzt: Öffne „Turniere“, verbinde dein Event (Auto-Game-Sync erkennt das Spiel automatisch!), klicke auf „🔄 Daten synchronisieren“ und einmalig auf „🚀 In Overlays laden“, um Event-Titel, offizielles Logo, Brackets, Platzierungen und Teilnehmerliste vorab auszufüllen – ohne deine visuellen Designs anzutasten."
        ],
        "tips": [
          "Möchtest du am Vorabend alles offline durchspielen? Geh zu Turniere → ⚡ Demo (Offline), wähle dein Spiel, übe das komplette Turnier durch und klicke danach einfach auf „🧹 Turnier leeren“!",
          "Wenn du in OBS einen Stinger-Übergang nutzt, stelle unter Scorebars → Style Studio → FX & Eintritt die passende Eintrittsverzögerung (ms) ein, damit die Scorebar exakt nach dem Ausblenden des Stingers animiert einfliegt."
        ]
      },
      {
        "id": "wf-modes",
        "icon": "🧭",
        "shortTitle": "1. Event-Modus wählen",
        "title": "Phase 1 — Alle 4 Wege, ein Event zu betreiben (wähle, was zu dir passt)",
        "badge": "4 WORKFLOWS",
        "diagram": "broadcastModesMatrix",
        "what": "FGC Open Scorebars passt sich im selben Bedienfeld an 4 unterschiedliche Event-Typen an – und du kannst sie sogar im selben Stream miteinander kombinieren.",
        "controls": [
          {
            "name": "🏆 A. Offizielles Turnier (Start.gg / Challonge)",
            "desc": "Ideal für Brackets mit 8 bis 512+ Spielern. Automatische Teilnehmerliste, Pools (Gruppenphase als Round Robin & Elimination), Pool-Bäume, Top-32-/Top-16-/Top-8-Brackets, Stream-Warteschlange, 1-Klick-Nächstes-Match und direkte Ergebnisübermittlung."
          },
          {
            "name": "🎮 B. Local / Weekly / Casual (100 % manuell)",
            "desc": "Keine API-Tokens nötig. Speichere Stammspieler einmalig in deiner Spieler-Datenbank (Tag, Land, Region, Charakter, Avatar) und lade jeden Spieler in 2 Sekunden über das Dropdown „Name ▾“. Brackets und Top-8-Ergebnisse lassen sich jederzeit manuell bearbeiten."
          },
          {
            "name": "🛡️ C. Team Battle / Crew / Communities",
            "desc": "Gemacht für Land gegen Land, Region gegen Region, Club gegen Club oder 5v5 Crew Battles. Eigene große +1/−1-Buttons für den Team-Score (aktualisieren Scorebar-Tafel & VS Splash live), während der normale P1/P2-Bereich darunter das einzelne FT-Set steuert."
          },
          {
            "name": "👥 D. 2v2 Doubles / Duo (SSBU & 2XKO)",
            "desc": "Wähle in der Scorebars-Seitenleiste ein beliebiges „2v2 / Doubles“-Design: Teamkollegen-Felder, zweiter Champion & Fuse (2XKO) sowie Partner-Flaggen für Land/Region werden automatisch freigeschaltet."
          }
        ],
        "tips": [
          "Jede Änderung in Scorebars, VS Splash, Team Battle und Ergebnisse geht in Echtzeit LIVE an OBS (kein extra Veröffentlichen-Klick). NUR bei Brackets gibt es einen sicheren Entwurfsmodus, damit du andere Pools oder Cuts prüfen kannst, ohne OBS umzuschalten."
        ]
      },
      {
        "id": "wf-live-match",
        "icon": "🎮",
        "shortTitle": "2. Punkte & Live-Match",
        "title": "Phase 2 — So funktionieren Punkte, Match Point, Seitenwechsel, [W]/[L] & Hotkeys live",
        "badge": "KERNBETRIEB",
        "diagram": "matchLoopDiagram",
        "what": "Alles, was du wirklich anfasst, während zwei Spieler live im Stream gegeneinander antreten: Punkte vergeben und korrigieren, automatischen Match Point auslösen, Seiten tauschen, [W]/[L] für Grand Finals setzen und das HUD ein- oder ausblenden.",
        "steps": [
          "Spieler & Charaktere prüfen: Vergewissere dich, dass P1 (links) und P2 (rechts) mit dem Spielbildschirm übereinstimmen. Sitzen die Spieler auf der Bühne seitenverkehrt, drücke „⇄ Seiten tauschen“ (Alt+S) – das tauscht Namen, Tags, Flaggen, Charaktere UND Punkte mit 1 Klick (und hält die Ergebnisübermittlung an Start.gg/Challonge automatisch korrekt!).",
          "Runde & Format wählen: Klicke auf einen Schnellauswahl-Chip für die Runde (Pools, Top 16, Top 8, W. Semis, W. Finals, L. Finals, Grand Finals, GF Reset) und wähle das Format (FT2, FT3, FT5, BO3, BO5 …).",
          "Automatischen Match Point (🔥) verstehen: Du musst Match Point NIEMALS manuell einschalten! Abhängig vom Format erscheinen das 🔥-Badge und der Soundeffekt automatisch, sobald ein Spieler nur noch 1 Sieg vom Set-Gewinn entfernt ist (FT2 = bei 1 Pkt., FT3 = bei 2 Pkt., FT5 = bei 4 Pkt., FT10 = bei 9 Pkt., BO3 = bei 1 Pkt., BO5 = bei 2 Pkt.).",
          "Jedes Spiel in Echtzeit werten: Klicke auf die großen Buttons „+1 PUNKT P1“ / „+1 PUNKT P2“ (oder drücke Alt+1 / Alt+2). Verklickt? Klicke auf „-1 Punkt abziehen“ (oder Alt+Shift+1 / Alt+Shift+2). Set neu starten? Klicke auf „↺ Reset 0-0“ (Alt+R).",
          "Grand Finals [W] / [L] & Bracket Reset: Stelle den Winners-Finalisten auf [W] und den Losers-Finalisten auf [L]. Gewinnt der [L]-Spieler das erste Set, stelle beide Spieler auf [L], klicke auf den Runden-Chip „GF Reset“ und anschließend auf „↺ Reset 0-0“!",
          "Saubere Pausen & Charakterauswahl: Drücke Alt+H (oder „👁 Overlay EIN/AUS“ in der oberen Leiste), um die Scorebar während Ladebildschirmen oder Pausen sanft auszublenden, und drücke erneut Alt+H (oder Alt+E für Intro-Wiederholung), sobald das Gameplay beginnt."
        ],
        "controls": [
          {
            "name": "Alt + 1 / Alt + 2",
            "desc": "+1 Punkt für Spieler 1 / Spieler 2 (sofortiges OBS-Update + SFX)"
          },
          {
            "name": "Alt + Shift + 1 / 2",
            "desc": "-1 Punktkorrektur für P1 / P2"
          },
          {
            "name": "Alt + S / Alt + R",
            "desc": "Seiten tauschen (P1 ⇄ P2) / Punktestand auf 0–0 zurücksetzen"
          },
          {
            "name": "Alt + H / Alt + E",
            "desc": "Scorebar sanft ein-/ausblenden / OBS-Eintrittsanimation wiederholen"
          }
        ],
        "tips": [
          "Match Point lässt sich jederzeit über das Kontrollkästchen „MATCH POINT“ in der Rundensteuerung abschalten, wenn du Casuals oder Exhibitions spielst."
        ]
      },
      {
        "id": "wf-next-match",
        "icon": "⏭",
        "shortTitle": "3. Nächstes Match & Melden",
        "title": "Phase 3 — Ein Set sauber abschließen & flüssig zum nächsten Match wechseln",
        "badge": "LIVE-ÜBERGANG",
        "what": "Die exakte Schritt-für-Schritt-Abfolge zwischen dem Ende eines Sets und dem Start des nächsten – sowohl für Turniere mit Start.gg / Challonge als auch für manuelle Offline-Events.",
        "steps": [
          "1. Lass das Endergebnis 3–5 Sekunden lang im Stream stehen, während sich die Spieler die Hand geben.",
          "2. (Start.gg / Challonge) Wenn du Ergebnisse selbst meldest, klicke in der Leiste für das aktive Match auf „📤 Ergebnis melden“ – bestätige den Sieger, und Ebene 1 synchronisiert sich automatisch neu. Wenn ein anderer TO am Bracket-Desk meldet, klicke einfach auf „🔄 Daten synchronisieren“ (oder lass Auto-Sync 15s aktiviert).",
          "3. Schalte deine OBS-Szene VOM Gameplay WEG – wechsle zu deiner „VS Splash“-Szene oder deiner „Brackets / Pools“-Szene, während die Caster das Match besprechen. (Ändere niemals die Spielernamen, solange noch das Siegerbild im Gameplay zu sehen ist!)",
          "4A. (Mit Start.gg / Challonge) Öffne das Menü „🎯 Synchronisiertes Match“ direkt unter der Vorschau (filtere nach 📺 Stream oder 🔥 Offen), wähle das nächste Match und klicke auf „✓ Match übernehmen“ – ODER klicke einfach auf „⏭ Nächstes“! Klicke außerdem auf „⚔️ An VS senden“ (oder lade es direkt in VS Splash), damit der VS-Screen das kommende Matchup zeigt.",
          "4B. (Manuell / ohne API) Speichere neue Spieler mit 💾, wähle die nächsten beiden Spieler aus dem Dropdown „Name ▾“ deiner Spieler-Datenbank (Flaggen, Sponsor, Charakter & Avatar werden automatisch ausgefüllt!), klicke auf „↺ Reset 0-0“ und tippe den neuen Runden-Chip an.",
          "5. Lebensretter Rückgängig — „⏮ Zurück“: Zu früh auf „Nächstes“ geklickt oder vergessen, das letzte Set zu korrigieren bzw. zu melden? Klicke auf „⏮ Zurück“, um sofort zum vorherigen Match inklusive EXAKTEM Punktestand zurückzuspringen!",
          "6. Sobald die Spieler Platz genommen und ihre Charaktere gewählt haben, schalte in OBS zurück zur Gameplay-Szene – deine Scorebar erscheint sauber bei 0–0, bereit für das nächste Set!"
        ],
        "tips": [
          "Das Laden eines Turnier-Matches von Start.gg / Challonge verändert NIEMALS dein Scorebar-Theme, deine Farben, Schriftarten oder verschobenen Positionen.",
          "Nutze den Button „🔒 Sperren“ in der Leiste für das aktive Match, wenn niemand versehentlich das laufende Match überschreiben soll."
        ]
      },
      {
        "id": "wf-between-matches",
        "icon": "📺",
        "shortTitle": "4. OBS-Szenen-Rhythmus",
        "title": "Phase 4 — Zwischen Matches: VS Splash (1v1 / 2×2), Pools, Brackets & Teilnehmerliste",
        "badge": "PROFI-BROADCAST-FEEL",
        "diagram": "bracketsFlowDiagram",
        "what": "So setzt du alle 4 visuellen Module in Pausen und zwischen Turnierphasen ein, damit dein Stream jederzeit lebendig und informativ wirkt.",
        "controls": [
          {
            "name": "👥 Pre-Show → Teilnehmerliste (/brackets?mode=entrants)",
            "desc": "Zeige vor Beginn der Pools (Gruppenphase) die komplette Liste ALLER angemeldeten Spieler (32, 64, 256+) mit flüssigem GPU-Auto-Scroll, während die Caster über Favoriten und Seeds sprechen."
          },
          {
            "name": "📊 Während der Pools → Pools & Pool-Baum (/brackets?mode=pools-groups)",
            "desc": "Zeige alle Round-Robin-Tabellen oder Eliminationsgruppen nebeneinander oder zoome in einen einzelnen Pool-Baum. Nutze unter Brackets den 🛡️ Entwurfsmodus, um Updates ungestört zu prüfen, und klicke erst auf „🚀 An OBS senden“, wenn alles passt."
          },
          {
            "name": "⚔️ Vor jedem Set → VS Splash 1v1 (/vs.html)",
            "desc": "Zeige die bildschirmfüllende 1v1-Matchup-Grafik mit Charakter-Rendern (oder hochgeladenen eigenen Fotos!), Flaggen, Sponsoren und Head-to-Head-Bilanz, während die Spieler ihre Controller anschließen."
          },
          {
            "name": "🧩 Start der Top 8 → Matchups 2×2 (/vs.html?mode=matchup-2x2)",
            "desc": "Klicke in VS Splash auf „Matchups 2×2“ und drücke auf „🧩 Top 8 laden“, um alle 4 Eröffnungs-Sets der Top 8 (Winners Semis + Losers R1 = 8 Spieler!) auf einem epischen Hype-Screen anzuzeigen."
          },
          {
            "name": "🏆 Zwischen Top-16- / Top-8-Sets → Live-Bracket (/brackets)",
            "desc": "Klicke auf „🔄 Daten synchronisieren“ → „✓ Top 8 / Top 16 übernehmen“ → „🚀 An OBS senden“, damit die Zuschauer nach jeder Elimination das aktuelle Bracket sehen. Redemption-Brackets werden automatisch ausgeblendet!"
          },
          {
            "name": "📋 Zwischenstand → Platzierungen (/brackets?mode=top16-table)",
            "desc": "Zeigt die aktuellen Top-8-/16-/32-/64-Platzierungen – live automatisch mit dem Badge „VORLÄUFIGE PLATZIERUNGEN“ und nach Turnierende mit „OFFIZIELLE ENDPLATZIERUNGEN“."
          }
        ]
      },
      {
        "id": "wf-team-battle",
        "icon": "🛡️",
        "shortTitle": "5. Team-Battle-Playbook",
        "title": "Phase 5 — Ein Team Battle / Crew Battle leiten (ohne jede Verwirrung)",
        "badge": "ECHTZEIT · 1 KLICK",
        "what": "Komplette, kinderleichte Anleitung für Land-gegen-Land-, Region-gegen-Region-, Club-gegen-Club- oder 5v5-Crew-Battles in Echtzeit über Scorebars und VS Splash.",
        "steps": [
          "1. Team Battle aktivieren: Setze unter Scorebars → Rundensteuerung das Häkchen bei „🛡️ Team-Battle-Anzeigetafel“. Die gemeinsame Team-Tafel erscheint sofort in OBS (standardmäßig unten mittig, damit sie niemals Lebensleisten verdeckt!).",
          "2. Beide Teams einrichten (einmalig): Klicke auf den Tab „🛡️ Teams“. Trage den Event-Titel und „First to wie viele Siege?“ (z. B. 5) ein. Lege für Team A & Team B Name, kurzes Tag, Landes-/Regionsflagge oder eigenes Logo sowie 2 Farben fest.",
          "3. Spieler blitzschnell hinzufügen: Tippe sie manuell ein ODER wechsle zu „📋 Spieler-DB“ (mit 1 Klick nach Region/Land filtern und „+ Hinzufügen“ drücken!). Klicke bei dem Spieler, der zuerst antritt, auf „▶ Spielen“.",
          "4. Merke dir die EINZIGEN beiden Punktesteuerungen (niemals verwechseln!):\n   • Große farbige Buttons „+1 ESP“ / „+1 FRA“ (obere Team-Battle-Leiste ODER in der Rundensteuerung) = TEAM-SCORE (Gesamtpunkte). Verklickt? Klicke auf „−1“.\n   • Große orange/lila Buttons „+1 PUNKT P1“ / „+1 PUNKT P2“ (normales Scorebar-Cockpit darunter) = EINZELNES FT-SET, das gerade läuft.",
          "5. Wenn ein Spieler sein FT gewinnt: Klicke einfach auf „+1 ESP“ (oder „+1 FRA“)! Das Team erhält live in OBS +1 Punkt, das Match wird im Verlauf protokolliert und das Einzel-FT setzt sich automatisch auf 0–0 zurück.",
          "6. Nächsten Spieler einwechseln: Klicke auf den Button „⏭“ direkt neben dem Dropdown für den aktiven Spieler (oder wähle jemanden direkt aus dem Dropdown). Name, Sponsor, Flaggen und Charakter laden sofort in die Scorebar!",
          "7. Zwischen Matches auf dem VS-Screen: Schalte VS Splash auf „🛡️ Team Battle“, um entweder „📋 Übersicht“ (komplette Aufstellungen + wer gewonnen/verloren hat) oder „⚔️ Aktives Match“ (1v1-Spotlight) mit animierten Team-Flaggen-Hintergründen und 1-Klick-PNG-Export in 1920×1080 anzuzeigen!"
        ],
        "tips": [
          "Du möchtest verschieben, wo die Team-Battle-Tafel auf dem Bildschirm sitzt? Öffne den unteren Tab „🛡️ Team-Battle-Anzeigetafel“ → wähle eines der 6 Layouts und klicke eine der 9 Bildschirmzonen an (oder ziehe sie mit der Maus direkt in der Vorschau!)."
        ]
      },
      {
        "id": "wf-closing",
        "icon": "🏅",
        "shortTitle": "6. Top-8-PNG & Aufräumen",
        "title": "Phase 6 — Grand-Finals-Abschluss, Top-8- / Sieger-Social-PNG & sauberer Reset",
        "badge": "NACH DEM STREAM",
        "diagram": "resultsFormatsDiagram",
        "what": "So beendest du deinen Broadcast wie ein Major-Turnier: Zeige live die Top 8 und das Champion-Spotlight in OBS, exportiere sofort einsatzbereite PNGs für X/Instagram, sichere den Match-Verlauf und räume alles sauber für dein nächstes Event auf.",
        "steps": [
          "1. Finale Synchronisation: Sobald die Grand Finals gemeldet sind, klicke ein letztes Mal auf „🔄 Daten synchronisieren“, damit die Platzierungen von VORLÄUFIG auf OFFIZIELLES ENDERGEBNIS wechseln.",
          "2. Endergebnisse laden: Öffne den Tab „Ergebnisse“ und klicke auf „✓ Platzierungen übernehmen“ – Platz 1 bis 8 (oder 12) werden automatisch mit Tags, Ländern, Regionen und Charakteren ausgefüllt, während dein visuelles Design erhalten bleibt.",
          "3. Live in OBS zeigen: Wechsle in OBS zu deiner Ergebnisse-Szene (/top8) in 16:9, um die Top 8 zu feiern – oder schalte auf eines der 6 speziellen „👑 1-Spieler / Sieger-Showcase“-Designs um, um den Champion ins Rampenlicht zu rücken!",
          "4. Social-Grafiken in 10 Sekunden exportieren: Ziehe jedes Charakter-Porträt für den perfekten Bildausschnitt zurecht, wechsle das Format auf 4:5 (1080×1350 für X/Instagram), 1:1 (Quadrat) oder 9:16 (Stories/Reels) und klicke auf „⬇ PNG exportieren“!",
          "5. (Optional) Match-Verlauf exportieren: Exportiere unter Turniere → Verlauf das komplette CSV-/JSON-Protokoll aller im Stream gespielten Matches.",
          "6. Sauberer Reset fürs nächste Event: Klicke auf „🧹 Turnier leeren“ → „Turnier komplett bereinigen (Empfohlen)“, um alte Spieler, Brackets, Pools und Auto-Logos zu entfernen – dabei bleiben 100 % deiner Designs, gespeicherten Presets, SFX und deiner Spieler-Datenbank erhalten!"
        ],
        "checklist": [
          {
            "id": "wf_srv",
            "label": "Vor dem Stream: Start_Scorebar.bat läuft + 1920×1080-OBS-Szenen bereit („Quelle deaktivieren, wenn nicht sichtbar“ AUS)"
          },
          {
            "id": "wf_packs",
            "label": "Vor dem Stream: Spiel-Design gewählt + Charakter-Pack offline heruntergeladen + Audio-SFX getestet"
          },
          {
            "id": "wf_sync",
            "label": "Vor dem Stream: Start.gg / Challonge verbunden & einmalig geladen (oder Spieler-DB / Team-Battle-Teams bereit)"
          },
          {
            "id": "wf_live",
            "label": "Live: In OBS immer zuerst zu VS Splash / Brackets wechseln, BEVOR die Spieler des nächsten Matches geladen werden"
          },
          {
            "id": "wf_close",
            "label": "Nach dem Stream: Endplatzierungen übernommen, Top-8- / Sieger-PNG exportiert und „Turnier bereinigen“ ausgeführt"
          }
        ]
      }
    ]
  },
  {
    "id": "obs",
    "icon": "🚀",
    "shortTitle": "OBS-Studio-Setup",
    "badge": "HIER STARTEN · OBS STUDIO",
    "title": "OBS-Studio-Integration & Schnellstart",
    "summary": "Visuelle Schritt-für-Schritt-Anleitung, wie du alle 5 Overlays von FGC Open Scorebars in 1920×1080 in OBS Studio einbindest, flackerfreie Szenenübergänge einrichtest, das Bedienfeld als Benutzerdefiniertes Browser-Dock in OBS integrierst und eine Turniertags-Checkliste nutzt.",
    "topics": [
      {
        "id": "obs-browser-source",
        "icon": "🌐",
        "shortTitle": "Browser-Quellen hinzufügen",
        "title": "Schritt 1 — Browser-Quellen in OBS Studio hinzufügen (1920×1080)",
        "badge": "ESSENZIELL",
        "diagram": "obsBrowserProps",
        "what": "Jedes Modul in FGC Open Scorebars rendert eine transparente 1920×1080-Webseite, die lokal von deinem PC bereitgestellt wird (http://localhost:8787). OBS lädt diese Seiten über Browser-Quellen.",
        "purpose": "Verbindet deine Livestream-Grafiken in Echtzeit mit dem Bedienfeld – ohne Cloud-Verzögerung, ohne Greenscreen/Chroma-Key und komplett unabhängig, selbst wenn der Bedienfeld-Tab geschlossen wird.",
        "steps": [
          "Starte den lokalen Server über Start_Scorebar.bat (lass das Terminalfenster während des gesamten Streams geöffnet).",
          "Wähle in OBS Studio deine Gameplay-Szene, klicke unter „Quellen“ auf „+“ → „Browser“ (Browser-Quelle) und nenne sie „FGC Scorebar“.",
          "Füge http://localhost:8787/ als URL ein und stelle Breite auf 1920 sowie Höhe auf 1080.",
          "Aktiviere „Audio über OBS steuern“, wenn du eigene SFX-Lautstärkeregler im OBS-Audio-Mixer haben möchtest.",
          "Lass „Quelle deaktivieren, wenn nicht sichtbar“ DEAKTIVIERT, damit Szenenwechsel sofort und absolut flackerfrei ablaufen.",
          "Platziere die Scorebar-Quelle ÜBER deiner Konsolen- / Spielaufnahme-Quelle (Game Capture) und klicke auf OK."
        ],
        "urls": [
          {
            "label": "1. Scorebar + Event-Leiste + Caster",
            "path": "/",
            "note": "Über der Spielaufnahme platzieren (1920×1080)"
          },
          {
            "label": "2. VS Splash (1v1, Matchups 2×2 & Team Battle)",
            "path": "/vs.html",
            "note": "Modus fest pinnen mit ?mode=1v1, ?mode=matchup-2x2 oder ?mode=team-battle"
          },
          {
            "label": "3. Brackets, Pools, Platzierungen & Teilnehmerliste",
            "path": "/brackets",
            "note": "Szenen fest pinnen mit ?mode=top8-de, ?mode=pools-groups, ?mode=top16-table oder ?mode=entrants"
          },
          {
            "label": "4. Endergebnisse (Top-8- / Top-12-Grafik)",
            "path": "/top8",
            "note": "1920×1080 für 16:9-Broadcast (4:5-Export über den PNG-Button)"
          },
          {
            "label": "5. Dedizierter Audio- & SFX-Hub (Optional)",
            "path": "/audio.html",
            "note": "Ein einziger OBS-Mixer-Kanal über alle Szenen bei Routing = Dedizierter Hub"
          }
        ],
        "tips": [
          "Nutze den Button „📋 URL“ in VS Splash oder Brackets, um eine auf einen bestimmten Modus gepinnte URL zu kopieren (z. B. /brackets?mode=entrants) und eigene OBS-Szenen dafür anzulegen.",
          "Jedes Overlay empfängt Updates von /api/state per Server-Sent Events (SSE) – Änderungen werden innerhalb von Millisekunden übertragen."
        ],
        "warnings": [
          "Stelle Breite/Höhe in den Eigenschaften der Browser-Quelle niemals kleiner als 1920×1080 ein – falls deine OBS-Arbeitsfläche 720p ist, belasse die Quelle bei 1920×1080 und drücke in OBS Strg+F (Ctrl+F), um sie sauber einzupassen.",
          "Wenn du in OBS einen Stinger-Übergang verwendest, stelle unter Scorebars → Style Studio → FX & Eintritt die passende Eintrittsverzögerung (ms) ein, damit die Scorebar exakt nach dem Stinger animiert erscheint."
        ]
      },
      {
        "id": "obs-scenes-dock",
        "icon": "📺",
        "shortTitle": "Szenen, Dock & Shortcuts",
        "title": "Schritt 2 — Empfohlene OBS-Szenen, Benutzerdefiniertes Dock & Hotkeys",
        "diagram": "obsSceneStack",
        "what": "Ein mehrstufiger OBS-Szenen-Workflow plus das integrierte Benutzerdefinierte Browser-Dock für OBS, mit dem du Punktestände, VS-Screens, Brackets und Turnier-Warteschlangen direkt in OBS Studio steuerst.",
        "purpose": "Spart dir lästiges Alt-Tabbing während laufender Sets und lässt dich sauber zwischen Gameplay → VS Splash → Bracket/Pools → Ergebnisse wechseln – inklusive Broadcast-Eintrittsanimationen.",
        "steps": [
          "Öffne in OBS Studio in der oberen Menüleiste „Docks“ → „Benutzerdefinierte Browser-Docks“.",
          "Für ein superkompaktes Live-Operator-Dock direkt in OBS erstelle ein Dock namens „FGC Live Dock“ mit der URL http://localhost:8787/dock.html – lege unter Scorebars → OBS & LAN individuell fest, welche Bereiche angezeigt werden (Punktestände, Spieler-Dropdown, @Handle, Landes- & Regionsflaggen, Turnier-Warteschlange, Brackets-Karussell mit Play/Pause/Weiter).",
          "Für den kompletten visuellen Editor innerhalb von OBS füge http://localhost:8787/panel.html hinzu (bei schmalen Breiten klappt die Designs-Seitenleiste automatisch in einen Tab ein).",
          "Alternativ kannst du das Bedienfeld oder das OBS Live Dock über den QR-Code unter Scorebars → OBS & LAN auf einem Smartphone oder Tablet öffnen."
        ],
        "controls": [
          {
            "name": "Alt + 1 / Alt + Shift + 1",
            "desc": "+1 / -1 Punkt für Spieler 1 (wenn das Bedienfeld im Fokus ist)"
          },
          {
            "name": "Alt + 2 / Alt + Shift + 2",
            "desc": "+1 / -1 Punkt für Spieler 2"
          },
          {
            "name": "Alt + S",
            "desc": "Seiten tauschen P1 ⇄ P2 (Namen, Sponsoren, Flaggen, Charaktere, Punkte)"
          },
          {
            "name": "Alt + R",
            "desc": "Match-Punktestände auf 0 - 0 zurücksetzen"
          },
          {
            "name": "Alt + H",
            "desc": "Scorebar-Overlay in OBS sanft ein-/ausblenden"
          },
          {
            "name": "Alt + E",
            "desc": "Live-Eintrittsanimation in OBS erneut abspielen"
          }
        ],
        "urls": [
          {
            "label": "Kompakte OBS-Live-Dock-URL (Empfohlen)",
            "path": "/dock.html",
            "note": "Konfigurierbar unter OBS & LAN · Warteschlange, Flaggen, Spieler & Karussell"
          },
          {
            "label": "URL für vollständiges Bedienfeld-Dock",
            "path": "/panel.html",
            "note": "OBS → Docks → Benutzerdefinierte Browser-Docks"
          }
        ],
        "checklist": [
          {
            "id": "server",
            "label": "Start_Scorebar.bat läuft und die Statusanzeige oben zeigt „Lokaler Server OK“"
          },
          {
            "id": "sources",
            "label": "Scorebar (/), VS (/vs.html), Brackets (/brackets) und Ergebnisse (/top8) in OBS in 1920×1080 eingebunden"
          },
          {
            "id": "shutdown",
            "label": "„Quelle deaktivieren, wenn nicht sichtbar“ ist bei allen Browser-Quellen DEAKTIVIERT"
          },
          {
            "id": "audio",
            "label": "Audio-Routing-Modus unter Audio & SFX ausgewählt und mit „🔊 Audio testen & freischalten“ geprüft"
          },
          {
            "id": "packs",
            "label": "Charakter-Pack des aktiven Spiels unter VS Splash → Style Studio → Packs offline heruntergeladen"
          },
          {
            "id": "trn",
            "label": "Start.gg / Challonge verbunden, Daten-Sync geprüft und „🚀 In Overlays laden“ getestet"
          }
        ]
      }
    ]
  },
  {
    "id": "scorebars",
    "icon": "🎛",
    "shortTitle": "Scorebars",
    "badge": "TAB 1 · LIVE-MATCH-HUD",
    "title": "Scorebars — Kompletter Broadcast-Leitfaden",
    "summary": "Beherrsche alle 108 Scorebar-Designs für 10 Fighting-Game-Familien (inkl. Tekken 8, SF6, 2XKO, Fatal Fury: CotW, Smash, Avatar, MK1, DBFZ, UMvC3 & GGST), universelles Auto-Fit (automatische Textanpassung) für lange Namen, schnelle Spiel- & Charakter-Packs, den Wechsel Flagge ↔ Team-/Sponsor-Logo, die Echtzeit-Team-Battle-Tafel, Style Studio, JSON-Export/Import für Meine Presets, Audio & SFX sowie OBS Live Dock und LAN.",
    "topics": [
      {
        "id": "sb-designs",
        "icon": "🎨",
        "shortTitle": "Scorebar-Designs",
        "title": "Scorebar-Design-Bibliothek (108 Designs · 10 Spielprofile + 🎨 Custom)",
        "what": "Eine scrollbare Bibliothek auf der rechten Seite mit 108 integrierten, HUD-kalibrierten Broadcast-Scorebars für Tekken 8, Street Fighter 6, 2XKO, Fatal Fury: CotW, Super Smash Bros. Ultimate, Avatar Legends, Mortal Kombat 1, Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 und Guilty Gear -Strive- – plus deine eigenen Custom-Scorebars aus dem Overlay Studio. Alle Designs verfügen über automatisches Auto-Fit (automatische Textanpassung) für lange Namen, damit lange Tags/Sponsoren niemals mit „...“ abgeschnitten werden.",
        "purpose": "Lässt dich mit einem Klick exakt die Geometrie der In-Game-Lebensleisten und die visuelle Energie des gestreamten Spiels treffen, ohne Kästchen manuell über Gesundheitsbalken ausrichten zu müssen.",
        "steps": [
          "Nutze das Spiel-Dropdown (Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, Universal) oder tippe Suchbegriffe ins Suchfeld ein.",
          "Filtere über die Kategorie-Chips: Alle, 🎨 Custom, ★ Meine Presets, 👤 1v1, 👥 2v2 / Doubles, ⚡ Blades, Charaktere oder Minimal.",
          "Klicke auf eine beliebige integrierte oder eigene Design-Karte, um das gespeicherte Werkslayout, die Typografie und die Farben sofort in Vorschau und OBS zu übernehmen (ein erneuter Klick auf eine aktive Karte stellt sauber deren gespeicherte Ausgangsbasis wieder her).",
          "Klappe die Seitenleiste auf kleinen Bildschirmen oder in OBS-Docks mit „✕“ ein – sie wandert dann automatisch in einen Tab „🎨 Designs“."
        ],
        "modifies": "Ändert state.theme und wendet die Werkseinstellungen des Designs an (Geometrie, HUD-Profil, Standardfarben, Schriftarten und Layout-Modus 1v1 vs. 2v2). Löscht niemals Spielernamen oder Punktestände.",
        "when": "Beispiel: Wechsel von Tekken 8 Singles zu 2XKO Duos – wähle „2XKO“ und filtere nach „👥 2v2 / Doubles“, damit Partner-Slots und der Abstand für doppelte Lebensleisten automatisch aktiviert werden.",
        "tips": [
          "Wähle „Charaktere“-Designs, wenn Charakter-Porträts direkt im HUD erscheinen sollen; wähle „Minimal“, wenn das Spiel bereits ein sehr volles oberes HUD hat.",
          "Bevor du nach umfangreichen Anpassungen ein brandneues offizielles Design ausprobierst, klicke oben in der Seitenleiste auf „💾 Speichern“, um deinen Look in ★ Meine Presets zu sichern."
        ]
      },
      {
        "id": "sb-preview",
        "icon": "👁️",
        "shortTitle": "Live-Vorschau",
        "title": "Interaktive Vorschau & direkte Steuerung auf der Arbeitsfläche",
        "what": "Ein Live-16:9-Broadcast-Monitor, der index.html?preview=1 über auswählbaren echten Gameplay-Screenshots (Tekken 8, SF6, 2XKO, Smash usw.) einbettet, damit du die HUD-Ausrichtung vor dem Livestream prüfen kannst.",
        "purpose": "Lässt dich jedes Element auf der Scorebar anklicken, um direkt zu seinen Einstellungen zu springen, oder Flügel, Mittelplatte, Event-Leiste und Caster direkt auf dem Bildschirm verschieben und skalieren.",
        "controls": [
          {
            "name": "Hintergrundauswahl (Tekken 8 / SF6 / …)",
            "desc": "Reines Vorschau-Gameplay-Mockup hinter der transparenten Scorebar zur Prüfung des Abstands zu den Lebensleisten (erscheint niemals in OBS!)."
          },
          {
            "name": "🎯 Bearbeiten",
            "desc": "Aktiviert Klick-zur-Inspektion: Ein Klick auf P1, P2, Runde, Flaggen, Event-Leiste oder Caster öffnet das passende Style-Studio- oder Tab-Panel."
          },
          {
            "name": "✋ Ziehen",
            "desc": "Lässt dich ganze Gruppen (P1-Flügel, P2-Flügel, Mitte, Event-Leiste, Caster) direkt auf der 16:9-Arbeitsfläche verschieben – funktioniert identisch bei integrierten Presets und Custom-Scorebars! Ein Doppelklick auf eine Gruppe setzt sie auf (0, 0) zurück."
          },
          {
            "name": "⇄ Spiegeln",
            "desc": "Spiegelt horizontale Verschiebungen und Breiten von P1 und P2 symmetrisch, damit beide Seiten perfekt ausbalanciert bleiben."
          },
          {
            "name": "↺ (Positionen zurücksetzen)",
            "desc": "Setzt individuell verschobene Positionen und Breiten auf das Werkslayout des aktiven Designs zurück."
          },
          {
            "name": "📐 Hilfslinien & 🔍 HUD",
            "desc": "Hilfslinien blendet Safe-Area-Ausrichtungslinien ein; HUD zoomt und beschneidet den Monitor gezielt auf die obere Scorebar."
          },
          {
            "name": "📌 Anpinnen & ⬇ PNG",
            "desc": "Anpinnen hält die Vorschau beim Scrollen der Steuerelemente fixiert; ⬇ PNG exportiert einen transparenten 1920×1080-PNG-Schnappschuss."
          }
        ],
        "modifies": "Änderungen in der Scorebar-Vorschau (Punkte, Namen, Style Studio, Drag-Offsets) synchronisieren sofort an /api/state und deine Live-Scorebar-Quelle in OBS. Mockup-Hintergrund, Hilfslinien, HUD-Zoom und Anpinnen sind rein lokale Hilfsmittel im Bedienfeld.",
        "when": "Ideal vor dem Livestream, um die Scorebar exakt über deinem Spiel-Screenshot auszurichten. Schalte oben „👁 Overlay EIN/AUS“ um, wenn du das OBS-Overlay beim Umpositionieren kurz ausblenden möchtest."
      },
      {
        "id": "sb-style-colors",
        "icon": "🎨",
        "shortTitle": "Stil: Farben & Fläche",
        "title": "Style Studio — Farben & Oberfläche",
        "badge": "STYLE STUDIO",
        "what": "Die visuelle Oberflächen- und Farb-Engine von Scorebars: steuert Oberflächenmaterial, Verlaufswinkel, Glas-Unschärfe/Deckkraft sowie Einzelfarben für Plattenoberfläche, P1, P2, Mitte, Text und Sponsoren.",
        "purpose": "Passt jedes der 92 integrierten Designs – oder deine eigenen Custom-Scorebars – ganz ohne CSS-Bearbeitung an dein Turnier-Branding an (z. B. Königsblau & Gold, Cyber-Magenta, klares helles Milchglas usw.).",
        "steps": [
          "Aktiviere „Eigene Farben & Oberfläche aktivieren“, damit deine individuelle Farbpalette die Standardwerte des aktiven Designs überschreibt.",
          "Wähle einen Oberflächenmodus: Verlauf (Gradient), Vollton (Solid), Milchglas (Frosted Glass), Metallic oder Theme-HG (behält den Originalhintergrund bei und erlaubt dir, Akzente umzufärben).",
          "Klicke auf eine 1-Klick-Schnellverlaufspalette oder passe Farbe A / Farbe B, Winkel (0°–360°), Glas-Unschärfe, Rahmendeckkraft und Oberflächendeckkraft individuell an.",
          "Stimme die Akzentpaare für P1 & P2, die Farben der Mittelplatte, den Namenstext und die Farbe der Sponsor-Tags fein ab."
        ],
        "modifies": "Aktualisiert Farb-, Verlaufs-, Glas- und Deckkraft-Variablen in state.style für die gesamten Scorebar-Flügel, die Mittelplatte und die Textebenen.",
        "tips": [
          "Nutze „⇄ Umkehren“ bei der Plattenoberfläche oder „⇄ P1/P2-Farben tauschen“, um Farbpaletten blitzschnell zu invertieren.",
          "Wenn du „Eigene Farben & Oberfläche aktivieren“ abwählst, wird sauber die Originalpalette des Designs wiederhergestellt, ohne deine gespeicherte Farbauswahl zu löschen.",
          "Du nutzt eine Custom-Scorebar? Mit der Leiste „🎨 Live-Farben für Custom-Elemente“ kannst du einzelne Teile unabhängig einfärben (sogar über einer Verlaufs-/Vollton-Palette!), einzelne Elemente mit ✕ zurücksetzen oder mit „💾 In Custom speichern“ deinen Live-Look dauerhaft übernehmen!"
        ]
      },
      {
        "id": "sb-style-fonts",
        "icon": "🔤",
        "shortTitle": "Stil: Schriftarten",
        "title": "Style Studio — Schriftarten & eigene PC-Schriftarten",
        "badge": "STYLE STUDIO",
        "what": "Steuert die Namensschriftart für Spieler und Runden, die Ziffernschriftart für Punkte, Schriftgröße (Skalierung), Zeichenabstand, Großbuchstaben, Kursiv, Punkteschräglage (Score Slant), Textschatten sowie das Hochladen oder Auswählen lokaler PC-Schriftarten.",
        "purpose": "Stellt sicher, dass lange Tags auch auf 720p-/1080p-Streams glasklar lesbar bleiben, und ermöglicht Turnieren, ihre offizielle eigene .TTF-/.OTF-/.WOFF2-Markenschrift über Scorebars, VS Splash, Brackets und Ergebnisse hinweg zu nutzen.",
        "steps": [
          "Wähle separate Schriftarten für Namen und Punktestände und justiere Schriftgröße sowie Zeichenabstand.",
          "Schalte Großbuchstaben, Kursiv, Punkteschräglage und Textschattentiefe nach Bedarf um.",
          "Eigene Schriftart hinzufügen: Klicke auf „⬆ Schriftart hochladen“ (.ttf/.otf/.woff2), um sie in data/fonts/ zu installieren (funktioniert automatisch in OBS + auf LAN-Geräten), oder nutze „💻 Lokale PC-Schriftart“ für unter Windows installierte Schriften."
        ],
        "modifies": "Namensschriftart, Skalierung, Zeichenabstand, Großbuchstaben und Kursiv wirken auf Spielernamen, Sponsoren und Rundenbezeichnungen. Punkteschriftart und Punkteschräglage wirken auf die Ziffernblöcke. Hochgeladene PC-Schriftarten stehen global in allen 4 visuellen Studios zur Verfügung."
      },
      {
        "id": "sb-style-shape",
        "icon": "📐",
        "shortTitle": "Stil: Form & HUD",
        "title": "Style Studio — Form, HUD-Geometrie, Mittelplatte, Flaggen & Match Point",
        "badge": "STYLE STUDIO",
        "what": "Präzisions-Strukturstudio zur Steuerung von Scorebar-Gesamtlayout, Flügelform, äußerer Klingenschräge, Position der Punkteblöcke, Maßen und Stil der mittleren Rundenplatte, 6 Flaggen-Integrationsstilen, Match-Point-Badge sowie Smash-spezifischen Layout-Steuerungen.",
        "purpose": "Passt jede Scorebar pixelgenau an individuelle Overlays, Spielerkameras oder unterschiedliche Spiel-HUDs an.",
        "controls": [
          {
            "name": "Globale HUD-Geometrie",
            "desc": "Layout, Form, Außenkante, Punkteposition, Rahmen, ISO-Code, Skalierung, Y-Versatz, Flügelbreite, Mittelabstand (Flügel näher/weiter vom Zentrum), vertikale Höhe (echte Höhe ohne Verzerrung von Text/Flaggen/Kreisen + optionale proportionale Skalierung & gekoppelte Mittelhöhe), vertikaler Flügelversatz (Y), Schräge und Deckkraft."
          },
          {
            "name": "Mittelplatten-Studio",
            "desc": "Eigene Steuerung für Skalierung, Schriftgröße, Breite, Höhe, Innenabstand, X-/Y-Versatz, Stil, Eckenradius, Rahmen, Leuchten (Glow), Layout und benutzerdefinierte Mittelfarben."
          },
          {
            "name": "Flaggen-Integrationsstile (6 Modi)",
            "desc": "Wechsle, wie Landes- und Regionsflaggen im Flügel sitzen (z. B. klares Badge, vollhoher Schnitt, verblendeter Hintergrund) + Flaggen-Einpassung."
          },
          {
            "name": "Match-Point-Anzeige",
            "desc": "Wähle Badge-Stil, Farbe und eigenes Label (z. B. MATCH POINT / GAME POINT), das automatisch erscheint, sobald ein Spieler 1 Punkt vom Sieg entfernt ist."
          },
          {
            "name": "Super-Smash-Layout (Smash-Designs)",
            "desc": "Flaggenposition, Logo-Modus und Infoposition speziell abgestimmt auf untere und obere Platten für Super Smash Bros. Ultimate."
          }
        ],
        "modifies": "Ändert geometrische CSS-Variablen und Layout-Flags in state.style und state.centerPlate für die Live-Scorebar."
      },
      {
        "id": "sb-style-flagfade",
        "icon": "🌊",
        "shortTitle": "Flaggen-Fade & Team-Logo",
        "title": "Style Studio — Flaggen-Überblendung (Fade) & Wechsel Flagge ↔ Team- / Sponsor-Logo",
        "badge": "STYLE STUDIO · FLAGGEN",
        "diagram": "flagSponsorCycleDiagram",
        "what": "Kombiniert den Live-Editor für die P1/P2-Flaggen-Überblendung (Fade) mit dem einklappbaren Untermenü „🏷️ Flagge ↔ Team- / Sponsor-Logo“ (standardmäßig AUS), das den Flaggen-Slot eines Spielers sanft mit dessen lokalem Team-/Sponsor-Logo abwechselt, sobald Sponsor/Tag zu einem Logo in data/branding/ passt.",
        "purpose": "Lässt dich gestochen scharfe Flaggen-Überblendungen für maximalen Namenskontrast gestalten UND zeigt automatisch die Team-Logos der Spieler (z. B. UYU, FaZe, Liquid) perfekt synchron über P1/P2 und alle Overlays hinweg an – ganz ohne leere Lücken oder defekte Symbole.",
        "steps": [
          "Für die Flaggen-Überblendung (Fade): Stelle sicher, dass der Flaggen-Integrationsstil (unter Form & HUD) einen Flaggen-Fade-Modus nutzt, und passe dann Fade-Richtung, Easing-Kurve, Vollton-Bereich (Solid Hold), Ausblendung (Fade-Out), Zoom und Farbmischung auf dem Live-P1/P2-Monitor an.",
          "Für Flagge ↔ Team-/Sponsor-Logo: Öffne das einklappbare Untermenü „🏷️ Flagge ↔ Team- / Sponsor-Logo“ ganz unten unter Flaggen-Überblendung (oder klicke auf die Verknüpfung „🏷️ Flagge ↔ Team-Logo“ unter Rundensteuerung → Flaggen) und aktiviere den Schalter.",
          "Stelle das Wechselintervall (2–30 s, Standard 5 s) und den Übergangsstil ein (✨ Sanfte Überblendung oder ⚡ Sofort).",
          "Lade ein Team-Logo direkt im Untermenü hoch, indem du das Tag eingibst (z. B. UYU) und auf „⬆ Team-Logo hochladen“ klickst (wird als data/branding/team_uyu.png gespeichert), oder lege uyu.png / .webp / .svg / .jpg direkt in data/branding/ ab. Empfohlene Spezifikationen: transparentes PNG/WebP/SVG, 256×256 bis 512×512 px (eng beschnitten). Erzwungene Grenzen: 48×48 bis 1024×1024 px und max. 1 MB.",
          "Nutze „🎯 Logo-Ausschnitt & Ausrichtung“ (Einpassen Contain / Bündig füllen, Innenrand, Zoom, X-/Y-Versatz, Neigungswinkel – automatisch auf P1/P2 gespiegelt) sowie „👁 Logo halten (Vorschau)“, um dein Logo bündig an jeder Scorebar-Klinge auszurichten, ohne OBS zu stören!",
          "Intelligenter Tag-Abgleich normalisiert automatisch Schreibweisen wie [UYU], UYU |, uyu. sowie Mehrfach-Sponsoren wie „Red Bull | UYU“ (einzelne Zeichen und zwischengespeicherte event_*-Turnierlogos werden ignoriert). Passt kein Logo oder schlägt das Laden eines Bildes fehl, bleibt nahtlos die normale Flagge stehen!"
        ],
        "modifies": "Speichert Flaggen-Fade-Masken und flagSponsor*-Einstellungen (Wechsel, Intervall, Übergang, Einpassung, Zoom, X/Y, Winkel, Innenrand) in Ebene 2 state.style (bleiben im JSON von „Meine Presets“ erhalten). Wirkt in Scorebars (nativ, Smash, Custom-Overlays), VS-Splash-Badges, Bracket-Badges, kleinen Flaggen-Badges bei Ergebnissen (ersetzt niemals große dekorative Karten-Flaggenhintergründe!) und im OBS Live Dock. Statische 1:1-PNG-Exporte bleiben immer sauber bei der Flagge."
      },
      {
        "id": "sb-style-fx",
        "icon": "✨",
        "shortTitle": "Stil: FX & Eintritt",
        "title": "Style Studio — FX, Oberflächentextur, Score-Pop & OBS-Szenen-Eintritt",
        "badge": "STYLE STUDIO",
        "what": "Konfiguriert die automatische OBS-Szenen-Eintritts-Choreografie (Animation, Verzögerung, Dauer), kombinierbare visuelle Effekte (Glow, Glanzlauf/Sheen, animierter Rahmen), Oberflächentexturen sowie „+1 Punkt“-Score-Pop-Animationen.",
        "purpose": "Verleiht deinem Stream echten Broadcast-Feinschliff – synchronisiert den Scorebar-Eintritt mit OBS-Stinger-Übergängen und lässt jeden erzielten Punkt richtig kraftvoll wirken.",
        "controls": [
          {
            "name": "Szenenübergangs-Zone",
            "desc": "Eintrittsanimationsstil, Eintrittsverzögerung (ms – exakt auf den Schnittpunkt deines OBS-Stingers abstimmen!), Dauer und Button „▶ Eintritt testen“."
          },
          {
            "name": "Visuelle FX (kombinierbar)",
            "desc": "Leuchtintensität (Glow), animierter metallischer Glanzlauf (Sheen) und animierter Rahmeneffekt."
          },
          {
            "name": "Oberflächentextur",
            "desc": "Dezente Carbon-, Raster-, Halbton- oder Scanline-Strukturen über dem Plattenmaterial."
          },
          {
            "name": "Score-Pop-Animation (+1 Punkt)",
            "desc": "Elastischer Pop + Blitz, 3D-Flip, vertikaler Walzen-Roll, Schockwellen-Ring oder Sofort + Dauer-Regler und Button „▶ Testen“."
          }
        ],
        "warnings": [
          "Nicht alle 87 Designs stellen jede Textur oder jeden Rahmeneffekt identisch dar – ultraminimalistische oder transparente Klingen-Designs halten Rahmen bewusst dezent."
        ]
      },
      {
        "id": "sb-presets",
        "icon": "💾",
        "shortTitle": "Meine Presets & Packs",
        "title": "Meine Presets & kombinierte Turnier-Broadcast-Packs",
        "what": "Zwei miteinander verbundene Preset-Werkzeuge: Scorebars → Style Studio → 💾 Meine Presets (für einzelne Scorebar-Presets + JSON-Export/Import) sowie das Fenster „📦 Meine Presets“ in der oberen Leiste (für Einzelmodul-Presets UND kombinierte Turnier-Broadcast-Packs über Scorebar, VS Splash, Brackets und Ergebnisse).",
        "purpose": "Bewahrt deine eigenen Farben, Schriftarten, Geometrie, FX und verschobenen Positionen auf, sodass du Turniere oder Spiele mit 1 Klick wechseln kannst, ohne etwas neu aufzubauen.",
        "steps": [
          "Scorebar-Stil speichern: Öffne Style Studio → 💾 Meine Presets (oder klicke auf „💾 Speichern“ in der Designs-Seitenleiste), gib einen Namen ein und klicke auf „💾 Aktuellen Stil speichern“.",
          "Komplettes Turnier-Pack speichern: Klicke oben in der Leiste auf „📦 Meine Presets“, wähle die einzuschließenden Module (Scorebar, VS, Brackets, Ergebnisse), benenne dein Pack und klicke auf „💾 Pack speichern“.",
          "Teilen oder sichern: Nutze „⬇ JSON exportieren“ und „⬆ JSON importieren“ (sowohl in Style Studio → Meine Presets als auch im Packs-Fenster verfügbar).",
          "Später laden: Klicke auf eine beliebige Karte unter „★ Meine Presets“ in der Seitenleiste oder im Fenster. Das Laden eines Presets überschreibt NIEMALS laufende Spielernamen, Punktestände oder Bracket-Ergebnisse."
        ],
        "warnings": [
          "Wenn du ein offizielles Design aus der Design-Bibliothek auswählst, ersetzt das deine aktuell ungespeicherten visuellen Anpassungen durch die Standardwerte dieses Designs – speichere eigene Tweaks also immer zuerst in „Meine Presets“.",
          "Direktes Umbenennen von Presets ist aktuell noch nicht implementiert: Um ein Preset umzubenennen, wende es an, speichere es unter dem neuen Namen und lösche den alten Eintrag."
        ]
      },
      {
        "id": "sb-casters",
        "icon": "🎙",
        "shortTitle": "Caster & Event",
        "title": "Caster- & Event-Leisten-Studio (Bauchbinden)",
        "what": "Ein Betriebs- und Branding-Tab innerhalb von Scorebars, der eine adaptive Event-Leiste (Turniertitel, Untertitel, Ticker, Event-Logo) sowie eine Caster-Namensleiste (bis zu 3 Caster mit Name, @Handle und Rolle) innerhalb derselben „/“-Browser-Quelle in OBS rendert.",
        "purpose": "Zeigt Event-Branding und Caster-Credits sauber an – mit automatischer Anti-Überlappungs-Logik, damit Event-Leiste und Caster niemals miteinander oder mit unten platzierten Smash-Scorebars kollidieren.",
        "steps": [
          "Schalte die Sichtbarkeit der Event-Leiste und/oder der Caster über die oberen Schalter ein (oder über die Kontrollkästchen „Untere Leiste“ / „Caster“ im Match-Cockpit).",
          "Fülle Event-Titel, Untertitel und Ticker aus und wähle bzw. synchronisiere das Event-Logo über „🎨 Logo wählen“ (Event-Logo-Studio).",
          "Trage bis zu 3 Caster ein (Name, @Handle, Rolle), wähle Trennzeichen und Mikrofonsymbol und klicke auf „Beide testen“, um die Eintrittsübergänge in der Vorschau zu prüfen."
        ],
        "modifies": "Aktualisiert state.eventBar und state.commentators, die auf index.html (Scorebar-Browser-Quelle) gerendert werden."
      },
      {
        "id": "sb-audio-sfx",
        "icon": "🔊",
        "shortTitle": "Audio & SFX",
        "title": "Broadcast-Audio- & eigene SFX-Engine (OBS-sicher)",
        "diagram": "audioRoutingDiagram",
        "what": "Eine komplette Broadcast-Sound-Engine ohne externe Abhängigkeiten mit 16 integrierten Fighting-Game-Soundeffekten, eigenem Audio-Upload (MP3/WAV/OGG/M4A/WEBM bis 6 MB in data/sfx/), 8 automatischen Event-Auslösern, einem Live-Soundboard, 5 1-Klick-Sound-Packs, Überschreibungen pro Preset sowie eigenen Signatur-SFX pro Spieler.",
        "purpose": "Löst knackige Soundeffekte bei Punkte-Updates, Match Point, Sieg, Rundenwechsel, VS Splash und Ergebnis-Enthüllungen aus – mit strikter Server-Deduplizierung, damit OBS beim Neuladen niemals doppeltes Echo oder Geister-Sounds abspielt.",
        "controls": [
          {
            "name": "Master-Audio & Routing",
            "desc": "SFX aktivieren, Live-Stummschaltung, Master-Lautstärke, Stummschaltung in Bedienfeld-Vorschauen, Anti-Spam-Cooldown (ms) sowie 3 OBS-Routing-Modi (Smart pro Overlay / Einzelquelle / Dedizierter Hub /audio.html)."
          },
          {
            "name": "Schnelles Live-Soundboard",
            "desc": "Klicke auf ein beliebiges Pad, um den Sound live in OBS abzuspielen; mit Shift+Klick hörst du ihn lokal in deinem Browser vor, ohne ihn im Stream auszugeben."
          },
          {
            "name": "8 automatische Event-Auslöser",
            "desc": "Punkt erzielt, Punkt rückgängig/Reset, Match Point, Match-Start, Sieg, Rundenwechsel, VS Splash und Ergebnis-Enthüllung – jeweils mit ▶ lokaler Vorschau & 📡 Live-OBS-Test."
          },
          {
            "name": "Eigene SFX-Bibliothek",
            "desc": "Ziehe eigene Audioclips per Drag & Drop hinein oder lade sie hoch – sie werden dauerhaft in data/sfx/ gespeichert."
          },
          {
            "name": "Priorität pro Preset & pro Spieler",
            "desc": "Binde eigene Sound-Packs an bestimmte Scorebar-Presets oder einzelne Spieler. Prioritätsreihenfolge: Spielername > Slot P1/P2 > Aktives Preset > Global."
          }
        ],
        "warnings": [
          "Browser-Autoplay-Richtlinie: Klicke einmal auf „🔊 Audio testen & freischalten“, wenn du Sounds im Bedienfeld vorhören möchtest. Aktiviere in OBS Studio in den Eigenschaften der Browser-Quelle unbedingt „Audio über OBS steuern“, damit das Audio im OBS-Audio-Mixer ankommt.",
          "Wenn du Scorebar, VS und Ergebnisse gleichzeitig geöffnet hältst und einen einzigen Mixer-Regler für alle Szenen haben möchtest, stelle das Routing auf „Dedizierter OBS-Audio-Hub“ und binde http://localhost:8787/audio.html ein."
        ]
      },
      {
        "id": "sb-players",
        "icon": "👥",
        "shortTitle": "Spieler & Match-Cockpit",
        "title": "Match-Cockpit & gespeicherte Spieler-Datenbank",
        "what": "Die Live-Eingabefelder für das Match (P1 links, Rundensteuerung in der Mitte, P2 rechts) plus der Tab „Gespeicherte Spieler“ (#tab-players) und das Auswahlmenü für synchronisierte Matches.",
        "purpose": "Trennt die schnelle manuelle Eingabe sauber von turnier-synchronisierten Daten, sodass du entweder Casual-Locals von Hand oder synchronisierte Start.gg-/Challonge-Matches mit 1 Klick bedienen kannst.",
        "controls": [
          {
            "name": "P1- / P2-Cockpit-Felder",
            "desc": "Sponsor/Tag, Name, schnelle Spielerauswahl, 💾 In DB speichern, Landesflagge (252) + Region/Bundesland (3.148) + 8 Offline-Vektorflaggen (Piraten & Memes), Bracket [W]/[L], übersichtliches Dropdown „Charakter“ (synchronisiert mit aktivem Spiel/Pack), Kostüm/Variante, Seed #, Pronomen, Inline-@Handle, Profil-Avatar-Upload, +1/-1 Punkte sowie 2v2-Partnerfelder bei Doubles-Designs."
          },
          {
            "name": "🎮 Schnell-Leiste Spiel/Pack & Tab 📦 Charakter-Packs",
            "desc": "Direkt unter dem P1/P2-Cockpit sitzt eine 1-Klick-Leiste für das aktive Spiel / Pack (sichtbar im Modus Einfach & Vollständig) sowie ein vollständiger Tab „📦 Charakter-Packs“ (189+ Spiele, Custom Packs, Offline-Download & schnelle Zuweisung für P1/P2). Ein Spielwechsel synchronisiert automatisch über Scorebars, VS Splash, Ergebnisse & Brackets hinweg!"
          },
          {
            "name": "Runden- & Sichtbarkeits-Schalter in der Mitte",
            "desc": "Rundenbezeichnung, Format (FT2/FT3/FT5/BO3/BO5), ⇄ Seiten tauschen, ↺ Punkte zurücksetzen, Smash-Stage-Auswahl, Flaggen-Modus + Verknüpfung zu Flagge ↔ Team-Logo sowie Sichtbarkeits-Häkchen für Format, Match Point, Charaktere, Stocks, Variante, Seed, @Handle, Pronomen, Stage, Meta-Leiste, Event-Leiste und Caster."
          },
          {
            "name": "Synchronisierte Match-Auswahl + ⏮ Zurück / ⏭ Nächstes",
            "desc": "Visuelle Match-Karten-Auswahl (Stream / Offen / Abgeschlossen / Alle + Suche), die Sets direkt von Start.gg, Challonge, Parry.gg oder Demo lädt, ohne visuelle Stile anzutasten. ⏮ Zurück stellt dein vorheriges Set samt Punktestand wieder her, falls du versehentlich weitergeschaltet hast."
          },
          {
            "name": "Tab Spieler (gespeicherte DB)",
            "desc": "Listet alle per 💾 gespeicherten oder aus Turnieren importierten Spieler (data/players.json, bis zu 400). Klicke P1/P2 zum manuellen Ausfüllen. Beim Laden eines Matches aus Start.gg, Challonge oder Parry.gg erfolgt automatisch ein Abgleich per Gamertag (Groß-/Kleinschreibung egal): Turnierdaten haben Vorrang, während deine lokale DB leere Felder (Charakter, Region, Avatar) automatisch auffüllt. Das OBS Live Dock liest players.json nur lesend, und Spieler-SFX liegen separat unter Audio & SFX."
          }
        ],
        "modifies": "Ändert state.p1, state.p2, state.round, state.format und Anzeige-Schalter. Manuelle Änderungen sind jederzeit möglich, auch wenn ein Turnier-Set verknüpft ist."
      },
      {
        "id": "sb-team-battle",
        "icon": "🛡️",
        "shortTitle": "Team-Battle-Modus",
        "title": "Team-Battle-Modus in Scorebars (Team-Score + Einzelpunkte)",
        "badge": "NEU · GEMEINSAMER MODUS",
        "what": "Ein eigener Broadcast-Wettkampfmodus für Land-gegen-Land-, Region-gegen-Region-, Club- oder Crew-Battles. Er zeigt ein gemeinsames Team-Score-Banner parallel zur aktiven Einzel-FT-Scorebar und teilt sich denselben Datensatz mit VS Splash.",
        "purpose": "Hält den Gesamtpunktestand des Team-Matches strikt getrennt von den einzelnen Sätzen des laufenden FT-Sets – so setzt du beim Spielerwechsel niemals versehentlich den Team-Score zurück.",
        "steps": [
          "Setze in der RUNDENSTEUERUNG das Häkchen bei „🛡️ Team-Battle-Anzeigetafel“, um Team Battle in Echtzeit LIVE in Vorschau und OBS zu aktivieren – kein separater Veröffentlichen-Button nötig! Durch Abwählen blendest du die Tafel in Echtzeit sauber aus, während alle Team-Punkte und der Verlauf erhalten bleiben.",
          "Direkt unter dem Schalter in der RUNDENSTEUERUNG kannst du über die direkten +1 / −1-Buttons mit 1 Klick Team-Punkte vergeben oder abziehen, Team-A-/Team-B-Match-Point unabhängig im Modus Auto/Manuell/Aus schalten oder über „⚙️ Tafel bearbeiten“ direkt ins Styling springen.",
          "Wähle im eigenen unteren Tab „🛡️ Team-Battle-Anzeigetafel“ zwischen 6 Broadcast-Layouts (Broadcast Dock, Blade Wings, Compact Pill, Split Badges, TV Corner Bug, Minimal Strip), 3 visuellen Harmonie-Modi (An aktive Scorebar anpassen / Team-Battle-Theme / Eigene Palette), einer 9-Zonen-Positionskarte (3×3, Standard: ⬇ Unten mittig), direktem Maus-Drag auf der 16:9-Vorschau, eigenen PC-Schriftarten, Farben und Match-Point-FX – alles wird in Echtzeit live in OBS aktualisiert.",
          "Klicke in der oberen Team-Battle-Leiste auf die großen farbigen +1 / −1-Buttons direkt neben jedem Team-Score, um Team-Punkte sofort zu vergeben oder rückgängig zu machen, wähle den aktiven Spieler aus (oder klicke auf ⏭ Nächster) und steuere die einzelnen FT-Punkte ohne jede Doppelung direkt darunter im normalen P1-/P2-Scorebar-Cockpit."
        ],
        "modifies": "Änderungen werden automatisch in data/team-battle.json gespeichert und in Echtzeit LIVE an die OBS-Browser-Quellen für Scorebar & VS Splash gestreamt."
      },
      {
        "id": "sb-obs-lan",
        "icon": "📡",
        "shortTitle": "OBS & LAN-Fernbedienung",
        "title": "OBS & Smartphone-/Tablet-LAN-Fernbedienung",
        "what": "Zentrales Dashboard mit allen 5 OBS-Browser-Quellen-URLs, dem Konfigurator für das anpassbare OBS Live Dock (/dock.html), den Tastenkürzeln sowie einem automatischen Offline-QR-Code, der auf die lokale WLAN-/LAN-IP-Adresse deines PCs (Port 8787) zeigt.",
        "purpose": "Lässt dich exakt festlegen, was im OBS Live Dock angezeigt wird (Punktestände, Spieler-Dropdown, @Handle, Landes- & Regionsflaggen, Turnier-Warteschlange, Live-Steuerung fürs Brackets-Karussell), und ermöglicht einem Co-TO, Punkte bequem über Smartphone/Tablet im lokalen WLAN zu bedienen, ohne den Stream-PC anzufassen.",
        "steps": [
          "Verbinde dein Smartphone oder Tablet mit exakt demselben WLAN-Router bzw. lokalen Netzwerk wie den Stream-PC.",
          "Öffne Scorebars → 📡 OBS & LAN und scanne den QR-Code (klicke auf „🔍 QR vergrößern“, um ihn aus größerer Entfernung zu scannen).",
          "Falls dein PC mehrere Netzwerkadapter besitzt (VPNs wie Radmin/Hamachi/WSL werden automatisch übersprungen), klicke bei Bedarf auf einen alternativen IP-Chip unter dem QR-Code.",
          "Wenn der mobile Browser in ein Timeout läuft, klicke auf „🛡️ Firewall-Fix kopieren“ und führe die einzeilige Windows-PowerShell-Regel aus, um TCP-Port 8787 in deinem lokalen Netzwerk freizugeben."
        ],
        "warnings": [
          "Die LAN-Fernbedienung funktioniert ausschließlich in deinem lokalen Netzwerk (es werden niemals Daten ins Internet hochgeladen). Öffentliches Veranstaltungs-WLAN mit aktivierter „AP-Isolation / Client-Isolation“ kann die Kommunikation zwischen Geräten blockieren – nutze auf Events am besten einen eigenen lokalen Router oder Hotspot."
        ]
      }
    ]
  },
  {
    "id": "vs",
    "icon": "⚔️",
    "shortTitle": "VS Splash",
    "badge": "TAB 2 · MATCH-INTRO & 2×2-BOARD",
    "title": "VS Splash — Leitfaden für 1v1-Match-Intros & Matchups 2×2",
    "summary": "Erstelle wirkungsvolle 1v1-VS-Screens und Top-8-Boards für 4 Matches (Matchups 2×2) aus 48 Designs und über 240 Spielen – inklusive direktem Verschieben auf der Arbeitsfläche, unabhängiger Style-Studio-Speicherung für 1v1 und 2×2 sowie 1080p-PNG-Export.",
    "topics": [
      {
        "id": "vs-concepts",
        "icon": "⚔️",
        "shortTitle": "1v1 vs. Matchups 2×2",
        "title": "Grundkonzepte: 1v1 VS vs. Matchups 2×2 (wichtiger Unterschied!)",
        "diagram": "vsModesDiagram",
        "what": "VS Splash rendert bildschirmfüllende 1920×1080-Matchup-Grafiken unter /vs.html in zwei klar getrennten Modi: ⚔️ 1v1 VS (eine eindrucksvolle Einzelmatch-Präsentation zwischen P1 und P2) und 🧩 Matchups 2×2 (ein 2×2-Raster, das 4 gleichzeitige Top-8-Bracket-Matches anzeigt – insgesamt 8 Spielerporträts).",
        "purpose": "Nutze 1v1 VS direkt vor Beginn eines Matches (oder in Pausen als „Als Nächstes“) und nutze Matchups 2×2, um die Eröffnungs-Matches der Top 8, Viertelfinals oder Finals im Stream und auf Social Media anzukündigen.",
        "controls": [
          {
            "name": "🎮 Live / ⏭ Warteschlange / ✏️ Manuell (1v1)",
            "desc": "„Live“ spiegelt dein aktives Scorebar-Match; „Warteschlange“ zeigt das nächste Match aus deiner synchronisierten VS-Match-Auswahl, ohne die Live-Scorebar zu verändern; „Manuell“ lässt dich jedes beliebige einmalige Matchup frei eingeben."
          },
          {
            "name": "⚔️ Synchronisierte VS-Match-Auswahl",
            "desc": "Visuelle, filterbare Match-Auswahl (Stream / Offen / Abgeschlossen / Alle) mit 1-Klick-Buttons „⚔️ An VS senden“ und „🧩 Top 8 (2×2) übernehmen“."
          }
        ],
        "warnings": [
          "Wichtige Unterscheidung: „Matchups 2×2“ in VS Splash ist ein Top-8-Board mit 4 Matches (4 Karten × 2 Spieler = 8 Porträts) und KEIN einzelner 2v2-Team-Splash-Screen. Nutze für 2v2-/Doubles-Team-Matches Scorebars → Filter „👥 2v2 / Doubles“. Ein eigener 2v2-Team-Modus für VS 1v1 ist aktuell noch nicht implementiert."
        ]
      },
      {
        "id": "vs-preview",
        "icon": "👁️",
        "shortTitle": "Vorschau & direktes Ziehen",
        "title": "VS-Vorschau, Klick-zur-Inspektion, direktes Ziehen & PNG-Export",
        "what": "Eine interaktive 16:9-Arbeitsfläche mit eingebettetem vs.html?preview=1, auf der jede visuelle Ebene (Hintergrund, Rahmen, Trenner, VS-Emblem, Kopfzeile, P1-/P2-Charaktere, Platten, Flaggen, Event-Logo und alle 8 Porträts in Matchups 2×2) direkt angeklickt oder verschoben werden kann.",
        "purpose": "Schluss mit mühsamem Schieberegler-Raten: Ziehe ein Charakter-Porträt einfach direkt zurecht, bis das Gesicht perfekt im Ausschnitt sitzt, zoome im 2×2-Modus mit dem Mausrad oder klicke das Event-Logo an, um es auszutauschen.",
        "steps": [
          "Lass „🎯 Bearbeiten“ und „✋ Ziehen“ in der VS-Symbolleiste aktiviert.",
          "Klicke ein beliebiges Element in der Vorschau an (oder nutze die Schnellauswahl-Chips unter der Arbeitsfläche), um exakt den passenden Tab im Style Studio zu öffnen.",
          "Ziehe Charaktere, Namensplatten, das VS-Emblem oder die Kopfzeile direkt an die gewünschte Position.",
          "Klicke auf „⬇ PNG“, um eine gestochen scharfe 1920×1080-Grafik für X/Twitter oder Discord zu exportieren, oder auf „📋 URL“, um die modusgepinnte OBS-URL zu kopieren (/vs?mode=1v1 oder /vs?mode=matchup-2x2)."
        ],
        "modifies": "Änderungen aktualisieren state.vs sofort und synchronisieren live an /vs.html in OBS. Anpassungen in VS Splash verändern NIEMALS deine Live-Scorebar-Spieler oder -Punktestände (außer du klickst im Warteschlangen-Modus auf „▶ An Live-Scorebar senden“)."
      },
      {
        "id": "vs-2x2",
        "icon": "🧩",
        "shortTitle": "2×2-Board & Moduswechsel",
        "title": "Matchups-2×2-Board & automatische 1v1-↔-2×2-Stilanpassung",
        "badge": "STYLE STUDIO",
        "what": "Ein eigener Editor für das 4-Karten-Top-8-Board im VS Style Studio – mit Runden-Presets (Top-8-Auftakt, Top-8-Mitte, Finals-Board oder 4 eigene Bracket-Slots), individuellen Karten-/Bannerfarben, Spiel-Roster-Zufallsauswahl sowie globalem und individuellem Zuschnitt für alle 8 Charakter-Porträts.",
        "purpose": "Lässt dich in Sekunden sendefertige Top-8-Matchup-Boards erstellen, passt die Steuerelemente im Style Studio automatisch zwischen 1v1- und 2×2-Modus an und bewahrt für jeden Modus eigene, voneinander unabhängige visuelle Einstellungen.",
        "steps": [
          "Klicke oben links in VS Splash auf „🧩 Matchups 2×2“. Die Vorschau wechselt zum 2×2-Board und das Style Studio öffnet automatisch „🧩 2×2-Board“ (reine 1v1-Tabs wie Trenner & VS, Platten & Flaggen und Charaktere werden ausgegraut).",
          "Klicke auf „✓ Synchronisierte Top 8 übernehmen“ (oder „⚡ Demo-Bracket“), um die 4 Matches direkt aus deinem Turnier zu füllen, ohne deine Porträt-Ausschnitte zu verlieren.",
          "Wähle das Runden-Preset (Auftakt, Top-8-Mitte, Finals oder 4 eigene Slots) und passe Karten-, Rahmen-, Winners-, Losers- und VS-Farben an.",
          "Ziehe jedes der 8 Porträts direkt in der Vorschau zurecht (Mausrad zum Zoomen, Doppelklick zum Zurücksetzen) oder nutze die globalen und individuellen Regler.",
          "Sobald du zurück auf „⚔️ 1v1 VS“ klickst, werden dein vorheriges 1v1-Design, Hintergrund, Rahmen und der zuletzt aktive Style-Studio-Tab automatisch vollständig wiederhergestellt!"
        ],
        "modifies": "Speichert 2×2-Board-Layout, Farben und alle 8 Porträt-Positionen in state.vs.matchup* und legt getrennte visuelle Modusprofile in state.vs.modeProfiles ab, sodass Änderungen an Hintergrund, Rahmen oder Design im 2×2-Modus niemals dein 1v1-Styling überschreiben."
      },
      {
        "id": "vs-style-studio",
        "icon": "✨",
        "shortTitle": "VS Style Studio (8 Tabs)",
        "title": "VS Style Studio — Alle visuellen Kategorien im Überblick",
        "badge": "STYLE STUDIO",
        "what": "Die zentrale Anlaufstelle für visuelle Anpassungen in VS Splash, aufgeteilt in 8 kontextbezogene Tabs: Hintergrund, 2×2-Board, Rahmen, Trenner & VS, Platten & Flaggen, Charaktere, Kopfzeile & FX sowie Packs.",
        "purpose": "Gibt dir millimetergenaue Kontrolle über jede einzelne Ebene deiner VS-Grafiken – von globalen Hintergründen und animierten Randbändern bis hin zur Elementreihenfolge auf Spielerplatten und dem Charakter-Zoom.",
        "controls": [
          {
            "name": "🖼️ Hintergrund (geteilt: 1v1 & 2×2)",
            "desc": "Hintergrundmodus (Theme / Benutzerdefiniert / Transparent), Split-Überschreibung (diagonal/vertikal/Chevron – 1v1), P1-/P2-/HG-/Akzent-Palette sowie animiertes Hintergrundmuster (Stil, Geschwindigkeit, Richtung, Deckkraft, Skalierung)."
          },
          {
            "name": "🧩 2×2-Board (nur 2×2)",
            "desc": "Top-8-Presets für 4 Matches, 4 eigene Slots, Karten-/Spaltenfarben, Eckenradius, Hintergrundtönung, Schalter sowie globaler + individueller Ausschnitt für alle 8 Porträts."
          },
          {
            "name": "✨ Rahmen (geteilt: 1v1 & 2×2)",
            "desc": "Außenrahmen-Stil (Arcade-Zacken, Cyber-Ecken, Doppel-Gold, Neon-Röhre, Manga-Tusche usw.), Stärke, Innenabstand, Glow sowie stilisierte Randbänder an allen 4 Seiten (Oben/Unten/Links/Rechts mit doppelter P1-/P2-Farbe & Scroll-Animation)."
          },
          {
            "name": "⚡ Trenner & VS (nur 1v1)",
            "desc": "Animierte Mitteltrennlinie (X-Tape, Chevron-Strom, Warnstreifen, Energiestrahl, Blitz, Neigung, Breite, Geschwindigkeit) + zentrales VS-Badge/-Emblem (Flügel, Raute, Sechseck, Comic-Burst, eigener Text, Skalierung, Drehung, Glow)."
          },
          {
            "name": "🏷️ Platten & Flaggen (nur 1v1)",
            "desc": "Oberfläche, Farben, Größe, Neigung und Ausrichtung der Spielerplatten, interne Elementreihenfolge (Punkte, Avatar, Flaggenposition), Flaggen-HG-Studio (Landes-/Regionsflagge in Platten einblenden) sowie Flaggen-Anzeigemodi."
          },
          {
            "name": "🧑 Charaktere (nur 1v1)",
            "desc": "Ausschnitt-Karte „🌐 Beide Charaktere (P1 + P2 Global)“ (Zoom 50 %–260 % mit 150 % Standard + Presets, gespiegeltes/paralleles Horizontal X, Vertikal Y, Beide spiegeln, Ausschnitt zurücksetzen), Spieler-Profilfoto-Modus, Idle-Bewegung, Schattentiefe, direkter Upload eigener 1v1-Bilder & Galerie für P1/P2 sowie individuelle P1-/P2-Feinanpassungen."
          },
          {
            "name": "🏆 Kopfzeile & FX (Kopfzeile 1v1 · FX & Logo geteilt)",
            "desc": "Komplettes Kopfzeilen-Studio (Form, Ausrichtung, Reihenfolge, Format-Badge, Farben), Eintrittsanimation & Tempo, Umgebungs-FX sowie Event-Logo-Studio (standardmäßig unten mittig, damit Spielerplatten frei bleiben)."
          },
          {
            "name": "📦 Packs & Custom Packs (240+ Spiele + lokal)",
            "desc": "Lade offizielle StreamHelperAssets-Packs offline herunter, lade einzelne eigene PNGs hoch (überschreibe offizielle Render oder füge zusätzliche Kämpfer hinzu), importiere ganze Bildordner gesammelt mit bearbeitbaren Namen und erstelle wiederverwendbare lokale Custom Packs (eigene Packs) für VS Splash 1v1, Matchups 2×2, Ergebnisse und Scorebar."
          }
        ],
        "tips": [
          "Eigene 1v1-Bilder, die du unter Charaktere (P1 / P2) hochlädst, werden in data/assets/_vs_custom/ gespeichert und bleiben beim Wechsel des VS-Designs erhalten – klicke jederzeit auf ✕, um zum Charakter-Render des aktiven Spiels zurückzukehren.",
          "Custom Packs (eigene Packs) funktionieren zu 100 % offline in VS Splash, Matchups 2×2, Ergebnisse und Scorebar – ganz ohne Eingriff in StreamHelperAssets und ohne Internetverbindung."
        ]
      },
      {
        "id": "vs-career-history",
        "icon": "🏅",
        "shortTitle": "Karriere & Match-Verlauf",
        "title": "VS Splash 1v1 — Karriere-Ergebnisse & Match-Verlauf des aktuellen Turniers",
        "badge": "START.GG PRO · OPTIONAL",
        "what": "Zwei unabhängige, optionale Module innerhalb von VS Splash 1v1 (beide standardmäßig AUS, damit der Screen sauber bleibt, solange du sie nicht aktivierst): 🏅 Karriere-Ergebnisse (historische Turnierplatzierungen mit Gold-/Silber-/Bronze-Badges und echten Event-Logos) und 📋 Match-Verlauf des aktuellen Turniers (bisherige W/L-Sets, Punktestände, Gegner & Bracket-Runden).",
        "purpose": "Liefert sofortiges Broadcast-Storytelling für Top 8 und Featured Matches, indem verifizierte Start.gg-Spielerprofile über ihre echte Player-ID abgerufen werden (mit Zwischenspeicherung und manueller Verknüpfungs-Option), während sich die Darstellung sauber an dein aktives VS-Design anpasst.",
        "steps": [
          "Öffne VS Splash → Style Studio → „🏅 Karriere & Verlauf“ (verfügbar im 1v1-Modus).",
          "Schalte „🏅 Karriere-Ergebnisse anzeigen“ und/oder „📋 Turnier-Match-Verlauf anzeigen“ unabhängig voneinander ein.",
          "Klicke auf „🔄 Beide Spieler synchronisieren“, um verifizierte Start.gg-Ergebnisse und Event-Logos abzurufen (oder wähle bzw. verknüpfe ein Spielerprofil manuell per Start.gg-URL oder Player-ID – oder trage Karriere-Einträge manuell ein).",
          "Passe Anzahl sichtbarer Einträge, Sortierung (Beste Platzierungen vs. Neueste), Farben, Schriftart und Eckenradius an oder ziehe bzw. verschiebe beide Panels frei entlang von X und Y (der Reset-Button stellt die saubere Standardposition wieder her).",
          "Für eine eigene Vollbild-Vergleichsansicht wechsle in VS Splash zu „📜 Verlauf“ (oder öffne /vs.html?mode=history direkt in OBS): gespiegelte P1/P2-Spalten mit aktiver Scorebar oben oder minimalem VS-Header, 4 Stilen und optional 0 % transparentem Hintergrund."
        ],
        "tips": [
          "Unvollständige Sets werden niemals als abgeschlossene W/L-Ergebnisse angezeigt, und Event-Logos werden lokal zwischengespeichert – für null CORS-Fehler in OBS und bei PNG-Exporten.",
          "Nutze die einklappbare Leiste „🎞️ Präsentationsmodus / Karussell“ direkt unter der VS-Vorschau, um /vs.html in OBS automatisch zwischen 1v1 VS, Verlauf (mit Scroll-Ende-Warten), Matchups 2×2 und Team Battle rotieren zu lassen."
        ]
      },
      {
        "id": "vs-team-battle",
        "icon": "🛡️",
        "shortTitle": "Team-Battle-Modus",
        "title": "VS Splash Team-Battle-Modus — Komplette Schritt-für-Schritt-Anleitung",
        "badge": "3. VS-MODUS · GETEILT",
        "what": "Der 3. native Modus von VS Splash (neben ⚔️ 1v1 VS und 🧩 Matchups 2×2), der denselben Live-Team-Battle-Datensatz wie Scorebars nutzt. Er rendert bildschirmfüllende 1920×1080-Grafiken in zwei Unteransichten: 📋 Übersicht (komplette Aufstellungen, Flaggen/Logos & Team-Score) und ⚔️ Aktives Match (das laufende 1v1-FT-Match eingerahmt von der Team-Battle-Kopfzeile).",
        "purpose": "Lässt dich mühelos Team Spanien gegen Team Frankreich, Andalusien gegen Extremadura oder Crew-/Club-Battles austragen, ohne den Team-Score mit dem Einzel-FT-Punktestand zu verwechseln – und passt dabei ALLE 48 vorhandenen VS-Designs oder 6 eigene Team-Battle-Stile automatisch an.",
        "steps": [
          "Klicke oben links in der Modusleiste von VS Splash auf „🛡️ Team Battle“. Direkt daneben schaltest du zwischen „📋 Übersicht“ (komplette Aufstellungen) und „⚔️ Aktives Match“ (aktuelles 1v1-Spotlight) um.",
          "Nutze „🛡️ Teams“, um Teamnamen, Kürzel, Typ (National/Regional/Club/Crew), Landes-/Regionsflaggen, eigene Logos, Farben und beliebig große oder auch unterschiedlich große Aufstellungen festzulegen (manuell oder direkt aus deiner Spieler-DB).",
          "Nutze „⚔ Punkte“ während des Live-Broadcasts: Klicke auf die großen farbigen +1 / −1-Buttons direkt neben jedem Team-Score, um Team-Punkte mit 1 Klick live zu vergeben oder abzuziehen (aktualisiert sowohl VS Splash als auch Scorebar in OBS in Echtzeit)!",
          "Verklickt? Klicke entweder direkt neben dem Team-Score auf −1 oder öffne „📜 Verlauf“, um jeden einzelnen Match-Eintrag sauber zu bearbeiten oder zu löschen.",
          "Klicke ein BELIEBIGES Element direkt in der VS-Vorschau an (Kopfzeile, Team A, Team B, Team-Score, Aufstellungs-Karten, VS-Mitte, Hintergrund) oder nutze die Schnellauswahl-Chips unter der Vorschau, um direkt zum passenden Editor zu springen.",
          "Klicke unter „🎨 Design & Farben“ auf EINES der 48 VS-Designs in der rechten Seitenleiste, um es automatisch an Team Battle anzupassen, stimme jede Farbe, Form, jeden Rahmen, jedes Muster und jeden Kartenstil fein ab – und sieh zu, wie OBS in Echtzeit live aktualisiert!"
        ],
        "controls": [
          {
            "name": "⚔ Punkte (Direkte Team-Anzeigetafel)",
            "desc": "Große direkte +1 / −1-Buttons neben jedem Team-Score (aktualisieren OBS mit 1 Klick live!), einzeilige Auswahl des aktiven Spielers mit Button „⏭ Nächster“ sowie eine optionale kompakte Einzel-FT-Zeile für den Modus „Aktives Match“."
          },
          {
            "name": "🛡️ Teams & Aufstellungen",
            "desc": "Wettbewerbstitel und -regeln (Zielpunktzahl, Standard-FT, Punkte/Sieg), Identität von Team A & Team B, Welt-/Regionsflaggen-Auswahl, Upload eigener Logos, Primär-/Sekundärfarben, Spieler hinzufügen/bearbeiten/umsortieren/einwechseln/löschen + Auswahl aus der Spieler-DB."
          },
          {
            "name": "📜 Verlauf & Korrektur",
            "desc": "Automatisches Protokoll jedes vergebenen Punktes mit „✏️ Korrigieren“ (berechnet den Team-Score ohne Duplikate neu) und 2-Klick-Löschen."
          },
          {
            "name": "🎨 Design & Farben (5 Unter-Studios)",
            "desc": "🎨 Themes & Sync mit 48 VS-Designs · 🏳️ Animierter Team-Flaggen-Hintergrund (5 Layouts, Fade-In/Out/Beides, unabhängige Flaggen/Logos/eigene Bilder für Team A & B) · 📐 Echte Kartenskalierung, Geometrie & direktes Drag-and-Drop in der Vorschau · 🔤 Globale & elementbezogene Typografie mit eigenen PC-Schriftarten (.TTF/.OTF-Upload + Erkennung lokaler Systemschriften) · 🔥 Match-Point-FX & isolierte Team-Battle-Presets."
          },
          {
            "name": "📸 Exakter 1:1-PNG-Export & Echtzeit-OBS",
            "desc": "Jede Änderung synchronisiert in Echtzeit LIVE an OBS (kein extra Veröffentlichen-Klick), und ein Klick auf „⬇ PNG exportieren“ speichert die exakte 1920×1080-Team-Battle-Komposition."
          }
        ],
        "modifies": "Gemeinsamer Team-Battle-Zustand (data/team-battle.json) + Live-Overlays für Scorebar & VS Splash in Echtzeit.",
        "warnings": [
          "Große farbige +1 / −1-Buttons = Team-Score (Gesamtpunkte). In Scorebars steuern die normalen P1-/P2-Buttons direkt darunter den Punktestand des einzelnen FT-Sets!",
          "Alles synchronisiert in Echtzeit live zwischen Scorebars, Rundensteuerung, VS Splash und OBS – ganz ohne Veröffentlichen-Buttons."
        ]
      }
    ]
  },
  {
    "id": "brackets",
    "icon": "🌿",
    "shortTitle": "Brackets",
    "badge": "TAB 3 · BRACKET, POOLS, PLATZIERUNGEN & TEILNEHMER",
    "title": "Brackets – Elimination, Round-Robin-Pools, Platzierungen & Teilnehmer-Leitfaden",
    "summary": "Verstehe die Turnierstrukturen (Top-8/16/32-Elimination, Round-Robin-Pools (Gruppenphase), Platzierungen und unbegrenzte Teilnehmerliste), arbeite sicher mit 🛡️ Entwurf vs. ⚡ Live für OBS und passe die Optik im Brackets Style Studio an.",
    "topics": [
      {
        "id": "bk-concepts",
        "icon": "🧭",
        "shortTitle": "Konzepte & Entwurf/Live",
        "title": "Grundkonzepte: Ansichten, TBD, Weiterkommen & 🛡️ Entwurf vs. ⚡ Live-Modus",
        "diagram": "bracketsFlowDiagram",
        "what": "Brackets steuert /brackets (1920×1080) mit 4 eigenständigen Broadcast-Ansichten: 🏆 Bracket (Top-8/16/32-Elimination), 📊 Pools (Gruppenphase: Alle-Pools-Übersicht + Einzelpool-Fokus), 📋 Platzierungen (Top-8- bis Top-64-Rangliste) und 👥 Teilnehmer (unbegrenzte Teilnehmerliste).",
        "purpose": "Trennt echte Turnierformate sauber voneinander, statt alles in einen einzigen Baum zu pressen, und lässt dich selbst entscheiden, ob Vorschau-Klicks lokal bleiben (🛡️ Entwurf) oder OBS sofort aktualisieren (⚡ Live).",
        "controls": [
          {
            "name": "🛡️ Entwurf vs. ⚡ Live-Schalter",
            "desc": "Entwurfsmodus (wie in OBS Studio): Prüfe Ansichten, Cuts und Pools lokal in der Vorschau, ohne das laufende OBS zu berühren, bis du auf „🚀 [Ansicht] an OBS senden“ klickst (oder auf „↺ Live“ zum Zurücksetzen). Live-Modus: Jeder Klick aktualisiert OBS sofort."
          },
          {
            "name": "● Auto 15s Echtzeit-Sync",
            "desc": "Klicke in der oberen Sync-Leiste auf die dezente Schaltfläche „● Auto 15s / ○ Auto AUS“, um abgeschlossene Match-Ergebnisse UND neu angemeldete Teilnehmer alle 15 Sekunden flackerfrei und mit Multi-Turnier-Broadcast-Schutz automatisch in das laufende OBS zu synchronisieren."
          },
          {
            "name": "🎮 4-Wege-Spiel-Sync & Badge",
            "desc": "Wähle ein Spiel in Brackets (oder lass es vom Turnier-Auto-Spiel-Sync erkennen), damit das Brackets-Ticker-Badge sowie die Charakter-Packs von Scorebar, VS Splash und Ergebnissen über alle 4 Overlays hinweg synchron bleiben."
          },
          {
            "name": "↻ Alle Ansichten synchronisieren",
            "desc": "Aktualisiert ALLE 4 Ansichten (Bracket + Pools + Platzierungen + Teilnehmer) gleichzeitig in OBS aus den Sync-Daten (oder aus Demo), ohne die gerade aktive Ansicht zu wechseln – ideal bei separaten OBS-Szenen mit ?mode=...-URLs."
          },
          {
            "name": "TBD & Weiterkommen",
            "desc": "„TBD“ bedeutet, dass das vorherige Match noch nicht beendet ist. Qualifikations-Brackets ohne Grand Finals (z. B. Top 16 → Top 8) zeigen exakte Weiterkommen-Badges (z. B. → TOP8 TEKKEN) statt einer falschen Champion-Krone."
          }
        ],
        "warnings": [
          "Die visuelle Bracket-Größe (Top 8, Top 16 oder Top 32) begrenzt NIEMALS die Gesamtanzahl der Teilnehmer deines Turniers – ein Event mit 256 Spielern zeigt alle 256 in der Teilnehmerliste, alle Gruppen in Pools und Top 32/16/8 im Bracket."
        ]
      },
      {
        "id": "bk-bracket-view",
        "icon": "🏆",
        "shortTitle": "Bracket (Top 8/16/32)",
        "title": "Elimination-Bracket (Top 8 / Top 16 / Top 32 · Winners & Losers)",
        "what": "Double- oder Single-Elimination-Bracket-Anzeige mit Winners immer oben, Losers unten, Grand Finals (plus optionalem Bracket Reset / GF Reset), verifizierten Pool-Herkunfts-Badges (z. B. P6·#1) und automatischem Ausschluss von Redemption-Brackets und Side-Brackets.",
        "purpose": "Stellt den Turnierverlauf auf 1920×1080-Streams übersichtlich und ohne Scrollen dar und passt sich automatisch den tatsächlich vorhandenen Cuts deines Turniers an (nicht verfügbare Cuts wie Top 32 bei einem 12-Spieler-Event werden ausgegraut).",
        "steps": [
          "Wähle in der kontextabhängigen HUD-Leiste Top 8, Top 16 oder Top 32.",
          "Filtere nach Beide, ▲ Winners oder ▼ Losers, wenn du eine Hälfte des Brackets größer hervorheben möchtest.",
          "Schalte „Pool-Herkunft“ um, um verifizierte Herkunfts-Chips ein- oder auszublenden, die Spieler mit ihrem Round-Robin- oder Elimination-Pool verknüpfen.",
          "Für manuelle Anpassungen oder Offline-Turniere kannst du jedes der 11 Top-8-Matches im Arbeits-Tab „🏆 Top-8-Slots“ bearbeiten (mit Sperr-Checkbox, um manuelle Änderungen beim erneuten Synchronisieren zu schützen)."
        ],
        "modifies": "Aktualisiert state.brackets.bracketCut, bracketSide, showOrigin, bracketTree und state.top8.sourceSlots (im Entwurfsmodus erst nach Senden/Anwenden an OBS übertragen, im Live-Modus sofort)."
      },
      {
        "id": "bk-pools-tree",
        "icon": "📊",
        "shortTitle": "Pools & Einzelpool / Baum",
        "title": "Pools (Round Robin & Elimination) + Einzelpool / Pool-Baum",
        "what": "Eine vereinte Pools-Ansicht (Gruppenphase) mit zwei Untermodi: „📊 Alle Pools“ (seitenweises Multi-Pool-Raster, das echte gemischte Gruppengrößen wie 4, 5, 6 oder 8+ Spieler berücksichtigt) und „🔍 Einzelpool“ (passt sich automatisch an das echte Format an: Round-Robin-Platzierungen + Match-Plan ODER Elimination-Pool-Baum).",
        "purpose": "Round-Robin-Pools werden NIEMALS fälschlich als Winners-/Losers-Brackets dargestellt: Die Einzelpool-Ansicht rendert links eine Platzierungstabelle (40 % Breite: W-L, ±G, verifiziertes Weiterkommen) neben einem Match-Plan nach Runden (60 % Breite). Ist ein Pool hingegen Double oder Single Elimination, zeigt Einzelpool seinen echten Pool-Bracket-Baum.",
        "steps": [
          "Klicke in der Brackets-Werkzeugleiste auf „📊 Pools“.",
          "Blättere unter „📊 Alle Pools“ mit ◀ / ▶ durch die Gruppen (die Anzahl „Pools pro Seite“ stellst du im Style Studio → Branding & Anzeige oder im Pools-Editor ein).",
          "Klicke auf „🔍 Einzelpool“ und wähle im Dropdown einen beliebigen Pool (oder klicke direkt in der Vorschau auf eine Pool-Karte), um den kompletten Round-Robin-Match-Plan oder den Elimination-Pool-Baum zu sehen.",
          "Manuelle Änderungen nimmst du unten in den Arbeits-Tabs „📊 Pools“ und „📋 Baum & Platzierungen“ vor."
        ]
      },
      {
        "id": "bk-standings-roster",
        "icon": "👥",
        "shortTitle": "Platzierungen & Teilnehmer",
        "title": "Platzierungen-Rangliste (Top 8–64) & unbegrenzte Teilnehmerliste",
        "what": "Zwei eigenständige Ansichten: 📋 Platzierungen listet Turnier-Platzierungen bis Top 64 mit automatischen Badges für VORLÄUFIG (PROVISIONAL) vs. OFFIZIELL FINAL (OFFICIAL FINAL), während 👥 Teilnehmer ALLE angemeldeten Teilnehmer (16, 64, 128, 256+) ohne Limit anzeigt.",
        "purpose": "Platzierungen verfolgt laufende Turnier-Rankings während und nach Pools sowie Finals; mit der Teilnehmerliste präsentierst du das komplette Teilnehmerfeld in Pre-Show- oder Pausen-Szenen mit flüssigem GPU-Auto-Scroll.",
        "controls": [
          {
            "name": "Cut & Layout der Platzierungen",
            "desc": "Wähle Top 8 / 16 / 32 / 64 und wechsle zwischen 📄 Broadcast-Seiten (16 pro Seite mit ◀/▶) oder 📜 Flüssigem Scrollen."
          },
          {
            "name": "Steuerung der Teilnehmerliste",
            "desc": "Spalten (Auto oder 2–6), Sortierung (Seed, A–Z, Pool, Rang), Scroll-Modus (Auto / Scroll / Statisch), ⏸ Pause, Regler für Geschwindigkeit & Start-/Endpause, Filter für Pool/Status/Suche sowie die eigene URL /brackets?mode=entrants."
          }
        ]
      },
      {
        "id": "bk-demo-tools",
        "icon": "🧰",
        "shortTitle": "Demo & Werkzeugleiste",
        "title": "Demo-Modus & Zusatzwerkzeuge (Logo, Intro, PNG, URL, Zurücksetzen, Anheften)",
        "what": "Integrierter Testdaten-Generator plus schnelle Broadcast-Werkzeuge auf der rechten Seite der Brackets-Vorschauleiste.",
        "controls": [
          {
            "name": "⚡ Demo",
            "desc": "Lädt fiktive Turnierdaten mit 64 Spielern (Bracket, Pools, Platzierungen, Teilnehmer), um Stile sicher ohne Live-Event zu testen. Immer klar mit dem DEMO-Badge markiert; um zu deinem echten Turnier zurückzukehren, klicke auf „Daten synchronisieren“ + Anwenden/Senden oder auf „Turnier leeren“."
          },
          {
            "name": "🏷️ Logo",
            "desc": "Öffnet das Event-Logo-Studio, um das Turnier-Logo automatisch zu synchronisieren, aus der gespeicherten Branding-Galerie zu wählen, ein PNG hochzuladen oder die Logo-Größe anzupassen (du kannst das Logo auch direkt in der Vorschau anklicken!)."
          },
          {
            "name": "🎬 Intro",
            "desc": "Spielt die Broadcast-Eintrittsanimation sowohl in der Vorschau als auch live in OBS erneut ab."
          },
          {
            "name": "⬇ PNG",
            "desc": "Rendert ein pixelgenaues 1920×1080-PNG der aktuell in der Vorschau gezeigten Ansicht und lädt es herunter (PNG exportieren)."
          },
          {
            "name": "📋 URL",
            "desc": "Kopiert die URL für die OBS-Browser-Quelle, fest auf den aktiven Modus gepinnt (z. B. /brackets?mode=pools-groups)."
          },
          {
            "name": "↺ (Brackets-Stil zurücksetzen)",
            "desc": "Setzt NUR visuelle Stil- und Farbüberschreibungen auf die Standardwerte des aktiven Designs zurück – löscht niemals Spieler, Pools oder Spielstände."
          },
          {
            "name": "📌 Anheften",
            "desc": "Hält den 16:9-Vorschaumonitor oben angeheftet, während du durch die Inspektor-Einstellungen scrollst."
          }
        ]
      },
      {
        "id": "bk-carousel",
        "icon": "🎬",
        "shortTitle": "Präsentations-Karussell",
        "title": "Autonomer Brackets-Präsentationsmodus / Karussell (Playlist)",
        "badge": "PAUSE · AUTONOM IN OBS",
        "diagram": "bracketsCarouselDiagram",
        "what": "Eine autonome Endlosschleifen-Playlist direkt in /brackets (läuft sogar weiter, wenn der Steuerpanel-Tab geschlossen ist!), die während Pre-Shows und Turnierpausen sanft zwischen Teilnehmern, Pools, Platzierungen und Bracket wechselt.",
        "purpose": "Hält Pausen-Szenen ganz ohne manuelles Klicken lebendig und informativ, überspringt leere Ansichten automatisch und wartet bei langen GPU-gescrollten Listen auf das Scroll-Ende, bevor zur nächsten Folie gewechselt wird.",
        "steps": [
          "Klappe im Arbeitsbereich „Brackets“ unter der Vorschau die kompakte Leiste „🎬 Präsentationsmodus / Karussell“ auf (sowohl im Modus „Einfach“ als auch „Vollständig“ verfügbar).",
          "Wähle ein 1-Klick-Preset (Pre-Show, Gruppenphase oder Finalphase) ODER baue deine eigene geordnete Playlist mit „+ Folie hinzufügen“, den Sortierpfeilen ↑/↓, Aktiv-Checkboxen und individueller Dauer pro Folie (4–120 s).",
          "Lass bei Folien für Teilnehmer und Platzierungen „Auf Scroll-Ende warten“ aktiviert, damit lange Teilnehmerlisten sauber bis zum Ende durchlaufen (mit automatischem Sicherheits-Timeout); passt die Liste auf den Bildschirm, gilt die feste Dauer.",
          "Wähle bei Pools-Folien den Pools-Modus: Aktueller Pool, Alle Pools (rotiert Pool für Pool mit eigener Zeitangabe Sek./Pool) oder Ausgewählte Pools (gezielt einzelne Pool-Chips umschalten!).",
          "Aktiviere die Playlist (berücksichtigt Entwurf vs. Live-Modus – bei Bedarf an OBS senden) und steuere sie direkt über die Live-Transporttasten (Start/Pause, Zurück, Weiter oder ▶ Zu Folie springen) im Panel ODER über das kompakte OBS Live Dock (/dock.html)!"
        ],
        "tips": [
          "Der 15-Sekunden-Auto-Sync im Hintergrund aktualisiert laufende Match-Ergebnisse und neue Teilnehmer nahtlos, OHNE den Timer der aktiven Folie zurückzusetzen oder Übergänge zu unterbrechen.",
          "Hast du eine eigene OBS-Browser-Quelle auf /brackets?mode=entrants oder ?mode=pools-groups gepinnt, respektiert sie ?mode= und ignoriert das Karussell, sofern du nicht ausdrücklich &carousel=1 anhängst."
        ]
      },
      {
        "id": "bk-style-studio",
        "icon": "✨",
        "shortTitle": "Brackets Style Studio",
        "title": "Brackets Style Studio – Einheitliche Optik-Anpassung (17 Designs)",
        "badge": "STYLE STUDIO",
        "what": "Bündelt alle visuellen Einstellungen von Brackets in einem einheitlichen Tab „✨ Style Studio“ mit 4 klaren Unterkategorien (Farben & Fläche, Schriften & Layout, Muster & FX, Branding & Anzeige), sauber getrennt von den Daten-Editoren (Top-8-Slots, Pools, Baum & Platzierungen, Teilnehmerliste).",
        "purpose": "Ermöglicht ein durchgängiges Styling für Brackets, Pools, Platzierungen und Teilnehmer über alle 17 integrierten Designs (CPT, EVO, TWT, EWC, Glass, SF6, Smash usw.) mit kalibrierter Broadcast-Lesbarkeit (100 % entspricht früheren 130 %, Regler 76 %–180 %) und universellem Auto-Fit (automatische Textanpassung) für lange Namen.",
        "controls": [
          {
            "name": "🎨 Farben & Fläche",
            "desc": "Hintergrundmodus (Theme / Benutzerdefiniert / Transparent), Verlaufsfarben sowie vollständige Paletten-Überschreibung (Karten-Hintergrund, Kartenrahmen, Primärtext, Gewinner-Highlight, Verbindungslinien, Akzent)."
          },
          {
            "name": "🔤 Schriften & Layout",
            "desc": "Display-Schriftart, Fließtext-Schriftart, kalibrierte Textskalierung (76 %–180 % mit gestochen scharfem Broadcast-Standard bei 100 % + eigene PC-Schriften), Header-Stil, Schnittform der Match-Zellen, Stil & Stärke der Verbindungslinien sowie Eckenradius der Karten."
          },
          {
            "name": "✨ Muster & FX",
            "desc": "Animiertes Hintergrundmuster (Theme / Symbole / Raster / Halbton / Diagonal / Hex / Keine), Richtung, Geschwindigkeit, Deckkraft, Skalierung und Eintritts-Choreografie."
          },
          {
            "name": "🏷️ Branding & Anzeige",
            "desc": "Titel, Untertitel, Modus-Badge, Fußzeilen-Ticker, Auswahl im Event-Logo-Studio, Ein-/Ausblenden-Schalter (Flaggen, ISO-Codes, Seeds, Sponsoren, Logo, Ticker, GF Reset) sowie Pools pro Seite."
          }
        ]
      }
    ]
  },
  {
    "id": "results",
    "icon": "🏅",
    "shortTitle": "Ergebnisse",
    "badge": "TAB 4 · TOP-8- / TOP-12-GRAFIKEN",
    "title": "Ergebnisse – Leitfaden für Top 8, Top 4, Podium & Social-Media-Grafiken",
    "summary": "Erstelle sendereife Grafiken für Top 8, Top 12, Top 4, Podium SOWIE das 1-Spieler-Sieger-Showcase in 4 nativen Formaten – 16:9 (OBS), 4:5 (Instagram/X), 1:1 (Quadrat) und 9:16 (Stories/TikTok/Shorts) – mit 38 Designs und 13 Layouts, direktem Porträt-Framing per Drag, Results Style Studio und Start.gg-/Challonge-Platzierungs-Sync.",
    "topics": [
      {
        "id": "res-designs-layouts",
        "icon": "🖼️",
        "shortTitle": "Designs, Sieger 1P & Formate",
        "title": "38 Designs, 13 Layouts (inkl. Sieger 1P) & 4 flexible Formate",
        "diagram": "resultsFormatsDiagram",
        "what": "Eine Bibliothek aus 38 Ergebnis-Vorlagen auf Basis von 13 echten Layout-Engines – inklusive des dedizierten 👑 1-Spieler-/Sieger-Showcases (mit den Kompositionen Hero Split, Center Poster und Vector Framed Card) – plus sofortigem Wechsel zwischen 16:9 (1920×1080), 4:5 (1080×1350), 1:1 (1080×1080) und 9:16 (1080×1920) sowie optionaler Top-12-Leiste (9. Platz × 4).",
        "purpose": "Erzeugt deinen Live-Siegerbildschirm für OBS (16:9 auf /top8), Social-Feed-Poster (4:5 & 1:1), vertikale Stories/Shorts (9:16) sowie einzelne Champion- oder Top-8-Spotlight-Karten aus exakt derselben Spielerliste.",
        "tips": [
          "Klicke oben in der Leiste auf „👑 Sieger 1P“ (oder wähle ein Design im Filter „👑 Sieger 1P“), um Platz 1 ins Rampenlicht zu stellen – oder wechsle „Hervorgehobener Spieler“ (1.–8.), um ein komplettes Set einzelner Top-8-Social-Karten zu exportieren!",
          "Du kannst im Sieger-Showcase-Panel auch ein eigenes Siegerfoto hochladen (z. B. der Spieler mit Pokal) oder ?aspect=9:16 in einer zweiten OBS-Browser-Quelle verwenden."
        ]
      },
      {
        "id": "res-preview-framing",
        "icon": "🎯",
        "shortTitle": "Vorschau & direktes Framing",
        "title": "Live-Vorschau & direktes Charakter-Porträt-Framing",
        "what": "Ein interaktiver Vorschaumonitor (results.html?preview=1), in dem du JEDES der 8 bzw. 12 Charakter-Porträts direkt verschieben, mit dem Mausrad zoomen, gezielt zu den Plätzen 1–8 springen und hochauflösende PNGs exportieren kannst.",
        "steps": [
          "Wähle oben rechts in der Werkzeugleiste 🖥 16:9 (OBS-Broadcast) oder 📱 4:5 (Twitter/Instagram-Poster).",
          "Ziehe ein beliebiges Porträt direkt in der Vorschau, um das Gesicht des Charakters zu zentrieren (Mausrad zum Zoomen).",
          "Nutze „🎛 Globales Bild-Framing (alle 8 Spieler zusammen)“ im Tab „Spieler“, um alle Render gleichzeitig zu verschieben oder zu zoomen, und feinjustiere danach einzelne Karten über 🎯.",
          "Klicke auf „🎬 Intro“, um die gestaffelte Einblend-Animation zu prüfen, oder auf „⬇ PNG“, um die fertige Grafik als PNG zu exportieren."
        ],
        "modifies": "Aktualisiert state.results live auf /top8. Ein erneuter Sync der Turnier-Platzierungen löscht NIEMALS dein manuelles Porträt-Framing (charZoom, charX, charY, charFlip) oder individuelle Kartenformen!"
      },
      {
        "id": "res-style-studio",
        "icon": "✨",
        "shortTitle": "Results Style Studio",
        "title": "Results Style Studio – Zentrales Design-Studio",
        "badge": "STYLE STUDIO",
        "what": "Ordnet alle visuellen Anpassungen der Ergebnisse im Tab „✨ Style Studio“ in 4 klaren Unterkategorien (Layout & Infos, Formen & Farben, FX & Muster, Header & Pack), sauber getrennt vom Daten-Editor „🏅 Spieler (Top 8/12)“.",
        "controls": [
          {
            "name": "📐 Layout & Infos",
            "desc": "Ausrichtung, vertikale Position, Scrim, Skalierung und X-/Y-Versatz der Spielerinfos, Position/Größe des Rang-Badges (1.–8.) & Kartenabstand sowie Charakter-Ausschnittsfenster (Einpassung, Fokus Y, Streifenbreite, Rand-Überblendung (Fade) + 1-Klick-Presets Nahaufnahme / Ganzkörper / Breit links)."
          },
          {
            "name": "🎨 Formen & Farben",
            "desc": "Layout-Überschreibung (alle 12 Engines), globale Kartenform & Rahmenstil/-FX/-Breite/-Schnitt/-Farbe, Display-Schriftart, Flaggen- & Avatar-Modi, Hintergrundmodus (Theme/Benutzerdefiniert/Transparent), Akzent- & Champion-Gold-Farben, globaler Zoom/Y-Versatz und Sichtbarkeitsschalter (Krone, Sponsor, Charaktername, Handles, Seed, Teilnehmerzahl)."
          },
          {
            "name": "✨ FX & Muster",
            "desc": "Gestaffelte Eintrittsanimation, Geschwindigkeit, Staffel-Verzögerung (ms), Ambient-FX, dezente Karten-Ruhebewegung und animiertes Hintergrundmuster (Typ, Richtung, Geschwindigkeit, Deckkraft, Skalierung)."
          },
          {
            "name": "🏷️ Header & Pack",
            "desc": "Event-Titel, Untertitel, Teilnehmerzahl, Datum/Fußzeile, Auswahl im Event-Logo-Studio sowie Auswahl für Spiel & Charakter-Render-Pack."
          }
        ]
      },
      {
        "id": "res-players",
        "icon": "🏅",
        "shortTitle": "Spieler & Platzierungs-Sync",
        "title": "Spieler, Einzelkarten & Start.gg-/Challonge-Platzierungen verwalten",
        "what": "Ermöglicht die manuelle Bearbeitung von Top 8 / Top 9 / Top 12 sowie den 1-Klick-Import aus den synchronisierten Platzierungen von Ebene 1 (Start.gg / Challonge / Parry.gg) – inklusive Multi-Charakter-Teams (2v2 / 3v3 wie KOF, DBFZ, UMvC3) pro Karte und individueller Länder-/Meme-Flaggen als Kartenhintergrund.",
        "steps": [
          "Für synchronisierte Turniere: Klicke auf „✓ Platzierungen anwenden“ (obere Leiste) oder „🔄 Jetzt synchronisieren“ – das Badge zeigt im laufenden Turnier PROVISIONAL (vorläufig) und nach Turnierende FINAL (endgültig).",
          "Aktiviere „Top 12 anzeigen (9. Platz × 4)“, wenn du die vier Spieler auf dem geteilten 9. Platz einbeziehen möchtest (volle Unterstützung für Drag, Zoom, Flaggen-Hintergrund und Multi-Charakter-Boxen ohne Abschneiden!).",
          "Bearbeite Sponsor, Name, Land/Region und Piraten-/Meme-Flaggen, Charakter und @Handle jedes Spielers oder lade ein eigenes Spielerfoto hoch.",
          "Klicke bei einer beliebigen Spielerzeile auf 🎯, um Folgendes aufzuklappen: (1) Multi-Charakter-Team-Slots (2, 3 oder mehr eigenständige Kämpfer hinzufügen, eigene PNGs hochladen, neu anordnen, Mini-Box- oder Split-Layout wählen – ganz ohne vorheriges Zusammenfügen von PNGs!), (2) Länder-/Meme-Flaggen-Hintergrund für diese Karte mit eigener Deckkraft und Ein-/Aus-Schalter sowie (3) individuelles Framing (Zoom, X, Y, Spiegeln) und Überschreibung der Kartenform!"
        ],
        "tips": [
          "Das Anwenden von Platzierungen in „Ergebnisse“ überschreibt NIEMALS deine Brackets- oder Scorebar-Overlays – jeder Arbeitsbereich bleibt sicher isoliert.",
          "Ist der Wechsel „Flagge ↔ Team-Logo“ aktiv, wendet „Ergebnisse“ ihn sauber auf das kleine Flaggen-Badge jeder Karte an, während dein großer dekorativer Länder-/Meme-Flaggen-Kartenhintergrund IMMER erhalten bleibt!"
        ]
      }
    ]
  },
  {
    "id": "tournaments",
    "icon": "🏆",
    "shortTitle": "Turniere",
    "badge": "TAB 5 · START.GG, CHALLONGE, PARRY.GG & TO-WORKFLOW",
    "title": "Turniere – Start.gg, Challonge, Parry.gg, Sync-Daten & Live-Workflow",
    "summary": "Verbinde Start.gg, Challonge, Parry.gg oder die Offline-Demo mit einem Klick, synchronisiere das erkannte Spiel automatisch über alle 4 Overlays, folge dem 4-Schritte-TO-Workflow, verstehe die Sicherheit zwischen Ebene-1-Sync-Daten und OBS Live, verwalte die Stream-Warteschlange mit ⏮ Zurück / ⏭ Weiter, steuere das Seeding und exportiere den Match-Verlauf.",
    "topics": [
      {
        "id": "trn-sync-data",
        "icon": "🔄",
        "shortTitle": "Sync-Daten (Ebene 1 vs. OBS)",
        "title": "Sync-Daten-Architektur: Warum Synchronisieren OBS NIEMALS automatisch überschreibt",
        "badge": "WICHTIGES KONZEPT",
        "diagram": "layer1VsLayer2",
        "what": "Eine durchgängige Zwei-Ebenen-Datenpipeline: Ein Klick auf „🔄 Daten synchronisieren“ (oder das Verbinden eines Turniers) lädt Teilnehmer, Seeds, Pools, Pool-Bäume, Top-8/16/32-Brackets, Platzierungen, Sets und Stream-Warteschlange auf Ebene 1 (data/tournament-sync.json) herunter, ohne das laufende OBS (Ebene 2: data/state.json) anzutasten.",
        "purpose": "Gibt dir die volle Sicherheit, Turnierdaten mitten im Stream zu aktualisieren, kommende Sets anzusehen oder Bracket-Updates zu prüfen, ohne die Zuschauer je mit einem ungewollten Overlay-Sprung zu überraschen.",
        "steps": [
          "Schritt 1 (Importieren): Verbinde Start.gg, Challonge oder Demo – „Verbinden“ ruft automatisch alle Turnierdaten ab und synchronisiert sie auf Ebene 1.",
          "Schritt 2 (OBS-Overlays vorbereiten): Klicke einmal auf „🚀 In Overlays laden“ (oben in der Leiste „Auf OBS anwenden“), um Titel, offizielles Logo, Brackets, Ergebnisse und VS-Up-Next zu befüllen – 100 % deiner visuellen Stile bleiben dabei erhalten.",
          "Schritt 3 (Live-Matches steuern): Lade Stream-Sets direkt aus „Turniere“ oder über das visuelle Menü für synchronisierte Matches in Scorebars und VS Splash.",
          "Schritt 4 (Event wechseln / beenden): Klicke auf „🧹 Turnier leeren“ → „Turnier komplett bereinigen (Empfohlen)“, um alte Turnierdaten und Caches rückstandsfrei zu entfernen, während alle deine visuellen Designs erhalten bleiben."
        ],
        "tips": [
          "Die obere Sync-Leiste zeigt den Anbieter (START.GG / CHALLONGE / PARRY.GG / DEMO), den Zeitstempel des letzten Syncs, die Anzahl von Teilnehmern/Sets/Pools/Platzierungen sowie erkannte Strukturen (z. B. Top 8/16 · 8 Pools).",
          "Auto-Spiel-Sync (#chk-trn-autogame, standardmäßig AN) erkennt das Spiel des Turniers automatisch und synchronisiert Charakter-Packs sowie Spiel-Badges über Scorebars, VS Splash, Ergebnisse und Brackets hinweg – alle deine visuellen Designs bleiben unverändert!",
          "Wenn du „Auto-Sync (15s)“ aktivierst, bleibt Ebene 1 aktuell UND neue Match-Ergebnisse sowie frisch registrierte Teilnehmer werden still ins laufende Brackets-OBS übernommen, solange dasselbe Turnier verknüpft ist."
        ]
      },
      {
        "id": "trn-startgg",
        "icon": "🟣",
        "shortTitle": "Start.gg einrichten",
        "title": "Start.gg-Integration, Event-Auswahl & Token-Datenschutz",
        "what": "Direkte GraphQL-Integration mit Start.gg mit vollständiger seitenweiser Teilnehmer-Abfrage (kein 64-Spieler-Limit), Multi-Phasen-Erkennung (Round-Robin-Pools → Top 16 → Top 8), automatischem Ausschluss von Redemption-Brackets, Stream-Warteschlange, Caching des offiziellen Event-Logos und Ergebnis-Meldung.",
        "steps": [
          "Erstelle einen kostenlosen persönlichen API-Token unter Start.gg → Developer Settings (zeige deinen Token niemals im Stream!).",
          "Füge unter Turniere → 🟣 Start.gg deine Turnier-URL oder den Slug ein (z. B. https://www.start.gg/tournament/your-event/event/tekken-8) und gib deinen API-Token ein.",
          "Standardmäßig ist „Token auf PC speichern“ DEAKTIVIERT (nur im RAM für diese Sitzung, niemals auf der Festplatte gespeichert). Aktiviere es nur auf deinem eigenen, vertrauenswürdigen Broadcast-PC.",
          "Klicke auf „🔌 Verbinden & importieren“. Hat das Turnier mehrere Spiele/Events, wechsle einfach über das Event-Dropdown – alle Sets, Pools, Brackets, Platzierungen und Teilnehmer werden automatisch neu synchronisiert.",
          "Aktiviere optional „Auto-Sync (15s)“, um Ebene 1 alle 15 Sekunden im Hintergrund zu aktualisieren (überschreibt OBS weiterhin niemals automatisch!)."
        ],
        "warnings": [
          "Meldet Start.gg einen Authentifizierungsfehler (401/403), erstelle deinen Token neu und prüfe, ob du Admin-/Melde-Berechtigungen besitzt, wenn du „📤 Ergebnis melden“ nutzen möchtest. Das Lesen öffentlicher Brackets funktioniert mit jedem persönlichen Start.gg-Token."
        ]
      },
      {
        "id": "trn-challonge",
        "icon": "🟠",
        "shortTitle": "Challonge einrichten",
        "title": "Challonge-Integration (Single-Stage & Gruppenphasen-Pools)",
        "what": "Vereinheitlichte Challonge-REST-Integration mit exakt demselben Ebene-1-Schema wie Start.gg: Top-8/16/32-Brackets, Gruppenphasen-Pools + Pool-Bäume, vorläufige/endgültige Live-Platzierungen, komplette Teilnehmerliste und Ergebnis-Meldung.",
        "steps": [
          "Wechsle den Anbieter-Tab auf „🟠 Challonge“.",
          "Füge die Turnier-URL oder den Slug ein (bei Organisations-/Subdomain-Events nutze das Format subdomain-slug oder füge die komplette URL ein) und gib deinen Challonge-API-Schlüssel ein.",
          "Klicke auf „🔌 Verbinden & importieren“ – ein einziger vereinheitlichter Sync befüllt Sets, Brackets, Pools (bei Two-Stage), Platzierungen und Teilnehmer.",
          "Nutze „🚀 In Overlays laden“, um deine OBS-Overlays zu befüllen und dabei alle visuellen Stile beizubehalten."
        ]
      },
      {
        "id": "trn-parrygg",
        "icon": "🟢",
        "shortTitle": "Parry.gg einrichten",
        "title": "Parry.gg-Integration (gRPC-Web · Vollständige Ebene-1-Vereinheitlichung)",
        "badge": "NEU · VEREINTER ANBIETER",
        "what": "Native gRPC-Web-Integration mit Parry.gg, vollständig vereinheitlicht mit Start.gg und Challonge: lädt Events, deduplizierte Seeds/Teilnehmer, Pools, Top-8/16/32-Brackets, Platzierungen, Sets sowie offizielle CDN-Logos/Avatare (parrygg.b-cdn.net) direkt auf Ebene 1.",
        "steps": [
          "Erstelle einen kostenlosen API-Schlüssel in deinen Parry.gg-Kontoeinstellungen (klicke auf den Link „KOSTENLOSEN TOKEN HOLEN ↗“ im Parry.gg-Tab).",
          "Wechsle den Anbieter-Tab auf „🟢 Parry.gg“, füge entweder eine öffentliche Turnier-URL (z. B. https://parry.gg/your-tournament) ODER eine Admin-URL mit /_manage/... ein und gib deinen API-Schlüssel ein.",
          "Klicke auf „🔌 Verbinden & importieren“ – funktioniert sogar sauber bei neu erstellten / noch nicht gestarteten (CREATED) Test-Turnieren, noch bevor „Start Tournament“ gedrückt wurde.",
          "Klicke auf „🚀 In Overlays laden“, um Scorebar, VS Splash, Brackets (alle 4 Ansichten ganz ohne DEMO-Fallback!) und Ergebnisse zu befüllen – 100 % deiner visuellen Stile bleiben erhalten."
        ],
        "tips": [
          "Dein Parry.gg-API-Schlüssel bleibt zu 100 % lokal (standardmäßig nur im RAM, oder lokal in data/integrations.json gespeichert, wenn „Token auf PC speichern“ aktiviert ist – er wird nirgendwo hochgeladen)."
        ]
      },
      {
        "id": "trn-live-queue",
        "icon": "🎮",
        "shortTitle": "Warteschlange, Vor/Zurück & Melden",
        "title": "Stream-Warteschlange, Aktive Match-Leiste (⏮ Zurück / ⏭ Weiter / Melden) & Seeding",
        "what": "Live-Match-Verwaltung über die Turniere-Warteschlange, die globale Aktive Match-Leiste (#active-match-bar) sowie die visuellen Menüs für synchronisierte Matches in Scorebars und VS Splash.",
        "controls": [
          {
            "name": "⏮ Zurück (mit Sitzungsverlauf)",
            "desc": "Springt zurück zum vorherigen von dir gesteuerten Match (bis zu 20 Matches) UND stellt den Spielstand wieder her, den du vor dem Weiterschalten hattest – ein Lebensretter, falls du vergessen hast, einen Punkt zu korrigieren oder ein Set zu melden!"
          },
          {
            "name": "⏭ Nächstes in der Warteschlange",
            "desc": "Schaltet sauber zum nächsten offenen bzw. Stream-Set in deiner Warteschlange weiter."
          },
          {
            "name": "📤 Ergebnis melden",
            "desc": "Übermittelt das aktuelle Scorebar-Ergebnis zurück an Start.gg / Challonge (mit Bestätigungsübersicht) und synchronisiert Ebene 1 automatisch neu, damit sich die Brackets sofort aktualisieren."
          },
          {
            "name": "⚔️ VS / 💾 Verlauf / 🔒 Sperren",
            "desc": "Sendet das aktive Set an VS Splash, speichert das Set im lokalen Match-Verlauf oder sperrt das aktive Match gegen versehentliches Überschreiben."
          },
          {
            "name": "🎯 Unter-Tab „Seeding & Phasen“",
            "desc": "Wechsle zwischen anfänglichem Event-Seed und Phasen-Seed, steuere die Seed-Sichtbarkeit in Scorebar / VS / Ergebnissen, durchsuche Teilnehmer und klicke auf „Live-Seeds für P1/P2 synchronisieren“."
          },
          {
            "name": "📜 Unter-Tab „Match-Verlauf & H2H“",
            "desc": "Protokolliert gespielte Sets, berechnet die direkte Head-to-Head-Bilanz für das aktuelle Matchup P1 vs. P2 und exportiert den Match-Verlauf als JSON oder CSV."
          }
        ]
      },
      {
        "id": "trn-demo-clear",
        "icon": "🧹",
        "shortTitle": "Demo & Sauberes Leeren",
        "title": "Offline-Demo-Modus (13 Spiele) & atomares „Turnier leeren“",
        "what": "Ein 100 % offline arbeitender Turnier-Simulator (64 Teilnehmer, 4 Pools, Stream-Warteschlange, Top-8/16/32-Brackets und Platzierungen für 13 Spiele) plus das atomare Werkzeug „🧹 Turnier leeren“.",
        "purpose": "Lässt dich deine komplette OBS-Show und das Style Studio schon vor dem Turniertag offline durchproben und danach alle Demo- oder Vor-Event-Daten sauber löschen – ohne zurückbleibende Namen, Logos oder zwischengespeicherte Brackets.",
        "steps": [
          "Zum Offline-Proben: Wähle „⚡ Demo (Offline)“, suche dir eines der 13 Spiele aus und klicke auf „🔌 Verbinden & importieren“.",
          "Beim Wechsel zu einem echten Turnier (oder nach Event-Ende): Klicke auf „🧹 Turnier leeren“ (in „Turniere“ oder in der oberen globalen Leiste).",
          "Wähle „🧹 Turnier komplett bereinigen (Empfohlen)“, um alte Turnierdaten, Pools, Brackets, das aktive Match und Auto-Logos über ALLE Overlays hinweg atomar zu löschen – 100 % deiner Designs, Presets, SFX und API-Tokens bleiben erhalten."
        ]
      }
    ]
  },
  {
    "id": "overlay-studio",
    "icon": "🎨",
    "shortTitle": "Overlay Studio",
    "badge": "EIGENE SCOREBARS · OHNE CODE",
    "title": "Overlay Studio – Eigene Scorebars aus deinen PNGs erstellen",
    "summary": "Praxisnahe visuelle Anleitung für jeden Bildschirm und jedes Untermenü von Overlay Studio: was „Flügel“ (Wings) und „Mittelplatte“ bedeuten, der schnellste Einstieg (lade NUR den P1-Flügel hoch und spiegle automatisch auf P2!), mehrschichtiges Live-Umfärben, Runden-Orb-Stanzer, eigene Event-Leisten-/Kommentatoren-Platten, Kontrast-Hintergründe und Teilen per .fgcpack.zip.",
    "topics": [
      {
        "id": "os-concepto-alas",
        "icon": "🦅",
        "shortTitle": "Flügel-Konzept & Wege",
        "title": "Was sind „Flügel“ (Wings), „Mittelplatte“ und die 3 Wege zu deinem Overlay",
        "badge": "HIER STARTEN · 30 SEKUNDEN",
        "diagram": "overlayStudioAnatomyDiagram",
        "what": "Wir nennen die linke Spielerleiste „P1-Flügel“ (P1 Wing) und die rechte Spielerleiste „P2-Flügel“ (P2 Wing), weil sie wie Flügel von der mittleren „Mittelplatte“ (Center Plate, auf der Runde und Format über dem Spiel-Timer stehen) nach außen ragen.",
        "purpose": "Zeigt dir die genauen Bestandteile einer Fighting-Game-Scorebar und hilft dir, ohne Überforderung den einfachsten Workflow für deine Grafiken zu wählen.",
        "controls": [
          {
            "name": "◀️ P1-Flügel (linke Leiste)",
            "desc": "Die linke Grafikplatte für Flagge, Sponsor + Name und Punktestand von Spieler 1 (P1). Exportiere sie LEER (transparentes PNG ohne aufgemalten Text oder Flaggen)."
          },
          {
            "name": "▶️ P2-Flügel (rechte Leiste – automatisch geklont!)",
            "desc": "Du musst P2 NICHT separat zeichnen, wenn beide Seiten symmetrisch sind: Lade NUR den P1-Flügel hoch, und das Studio spiegelt ihn automatisch auf P2 (wobei du die Farbe von P2 unabhängig anpassen kannst!)."
          },
          {
            "name": "🏆 Mittelplatte (optional)",
            "desc": "Kleine obere Mittel-Leiste bzw. Plakette für „WINNERS FINALS · FT3“ über dem Timer. Lass sie weg, wenn dein Design den Rundentext pur ohne Platte anzeigt."
          },
          {
            "name": "🏷️ Event-Leiste & 🎙️ Kommentatoren (optional)",
            "desc": "Optionale untere Broadcast-Platten (Bauchbinden). Wenn du sie hochlädst, ersetzen sie automatisch die integrierte Event-Leiste bzw. Kommentatoren-Anzeige in OBS."
          }
        ],
        "tips": [
          "Empfohlen für 90 % aller Designs: Wähle „🧩 Modulare Teile (Flügel + Mitte)“ und lade zuerst NUR dein P1-Flügel-PNG hoch. Mit 1 Klick klonst/spiegelst du auf P2, färbst P2 um und behältst getrennte OBS-Eintrittsanimationen nach links (←) und rechts (→).",
          "Möchtest du asymmetrische Grafiken (unterschiedliches Artwork für P1 und P2)? Entferne einfach das Häkchen bei „🪞 P1 spiegeln“ und lade ein eigenes P2-Flügel-PNG hoch.",
          "Willst du mehrere einzeln umfärbbare Teile (z. B. Kazuya-Handschuhe + Namensschatten + FT-Platte)? Exportiere jedes Teil als eigenes PNG und füge es über „+ Seitenteil (P1+P2)“ oder „+ Mittelteil“ hinzu.",
          "Hast du bereits alles auf ein einziges transparentes 1920×1080-PNG reduziert? Nutze „🖼️ 1 Vollbild (1920×1080)“ – beachte nur, dass es dann als ein einzelner Block animiert statt als getrennte Flügel."
        ]
      },
      {
        "id": "os-hub-referencias",
        "icon": "🏠",
        "shortTitle": "Hub & 1080p-Referenzen",
        "title": "Studio-Hub & 1080p-Basisreferenzen-Downloader (vor Photoshop/Canva)",
        "badge": "SCHRITT 0 · DESIGN-VORBEREITUNG",
        "diagram": "overlayStudioWorkflowDiagram",
        "media": [
          {
            "src": "/assets/tutorials/os-hub-overview.jpg",
            "kind": "img",
            "badge": "STUDIO-HUB",
            "caption": "Studio-Hub: zwischen Modulen wechseln (Scorebars / kommende Ergebnisse), neue Overlays anlegen, 1080p-Spielreferenzen herunterladen oder gespeicherte eigene Scorebars verwalten."
          },
          {
            "src": "/assets/tutorials/os-refs-download.webp",
            "kind": "gif",
            "badge": "GIF · 7 SPIELE",
            "caption": "1-Klick-Auswahl für Basisreferenzen (1080p): Lade den echten Gameplay-Screenshot (Vorschau) ODER die transparente HUD-Schutzzonen-Vorlage für jedes der 7 Spiele herunter."
          }
        ],
        "what": "Die Startseite von Overlay Studio, auf der du neue eigene Scorebars startest, bestehende öffnest, duplizierst, exportierst oder löschst und pixelgenaue 1920×1080-Spielreferenzen herunterlädst.",
        "steps": [
          "Klicke noch vor dem Zeichnen in Photoshop, Canva, Figma, Photopea oder GIMP auf „🖼️ Basisreferenzen (1080p) ▾“.",
          "Klicke neben deinem Spiel (Tekken 8, SF6, 2XKO, Fatal Fury, Smash, Avatar, MK1) auf „🖼️ Vorschau“, um einen pixelgenauen 1920×1080-Gameplay-Screenshot herunterzuladen – lege ihn in Photoshop als unterste Ebene ab, damit du Lebensbalken, Porträts und Runden-Orbs im echten Maßstab siehst.",
          "Klicke optional auf „📐 Vorlage“, um zusätzlich das transparente 1920×1080-HUD-Schutzzonen-PNG herunterzuladen (ROT = Spiel-HUD nicht überdecken, GRÜN = sichere Flügelzone, CYAN-KREISE = exakte Runden-Orbs).",
          "WICHTIG: Blende die Vorschau-/Vorlagen-Ebene aus oder lösche sie, bevor du dein transparentes PNG exportierst!",
          "Zurück im Studio-Hub gibst du einen Scorebar-Namen ein, wählst dein Zielspiel und klickst auf „🧩 Modulare Teile (Flügel + Mitte)“ (oder ziehst dein PNG direkt auf die Karte!)."
        ],
        "controls": [
          {
            "name": "🎛️ Scorebars / 🏆 Ergebnisse (Bald)",
            "desc": "Oberer Bereichsumschalter, der Overlay Studio neben Scorebars bereits für künftige eigene Ergebnis-/Top-8-Vorlagen vorbereitet."
          },
          {
            "name": "✏️ „<Overlay>“ fortsetzen → / 🏠 Studio-Hub",
            "desc": "Springe vom Hub direkt zurück in dein zuletzt bearbeitetes Overlay oder kehre aus der oberen Editor-Leiste jederzeit zum Hub zurück."
          },
          {
            "name": "📂 Meine eigenen Scorebars",
            "desc": "Live-Miniaturgalerie mit BEIDEN Flügeln im echten Maßstab samt 1-Klick-Aktionen für Bearbeiten, Verwenden/Live, .zip exportieren, Duplizieren und 2-Klick-Löschen."
          }
        ]
      },
      {
        "id": "os-paso1-alas",
        "icon": "🖼️",
        "shortTitle": "Schritt 1 · Flügel hochladen",
        "title": "Schritt 1 (Grafiken): Was du hochlädst, wie es geht & Auto-Spiegeln P1 → P2",
        "badge": "SCHRITT 1 · HAUPTGRAFIKEN",
        "media": [
          {
            "src": "/assets/tutorials/os-step1-wings.jpg",
            "kind": "img",
            "badge": "SCHRITT 1 · FLÜGEL",
            "caption": "Seitenleiste „Schritt 1 · Grafiken“: Lade den P1-Flügel hoch, lass „P1 spiegeln“ aktiviert (spiegelt automatisch auf P2 mit eigener Farbe) und ergänze optional eine Mittelplatte."
          }
        ],
        "what": "Hier lädst du deine Grafikdateien (PNG, WebP, SVG, GIF oder transparentes WebM-Video) hoch und legst fest, ob P2 automatisch P1 spiegelt oder eigene Grafiken nutzt.",
        "steps": [
          "Lade NUR „◀️ P1-Flügel (linke Leiste)“ hoch: per Drag & Drop oder Klick auf „PNG hochladen“. Zugeschnittene Flügel jeder Größe (z. B. 520×64 px) funktionieren perfekt – du musst sie nicht auf 1920×1080 auffüllen!",
          "Prüfe „▶️ P2-Flügel (rechte Leiste)“: Ist „🪞 P1 SPIEGELN“ aktiviert (Standard), erscheint P2 sofort horizontal gespiegelt. Ziehst du P1 auf der Arbeitsfläche (Canvas), spiegelt sich P2 symmetrisch mit.",
          "Willst du für P2 eine andere Grafik (z. B. asymmetrisches Badge oder Schriftzug)? Deaktiviere „🪞 P1 SPIEGELN“ und lade dein separates P2-PNG hoch.",
          "Optional „🏆 Mittelplatte“: Lade deine Grafik für Runde/FT hoch – sie zentriert sich automatisch oben in der Mitte.",
          "Optionale Zusatzgrafiken (unten in Schritt 1): „🧤 Vordergrund-Grafik“ liegt ÜBER den Spielernamen (ideal für überlappende Handschuhe, Funken oder Rahmen), und „🔥 Eigene Match-Point-Grafik“ erscheint NUR, wenn ein Spieler Match Point erreicht."
        ],
        "tips": [
          "Smarte Rettung für zugeschnittene Flügel: Ziehst du versehentlich einen kleinen zugeschnittenen Flügel in den Slot „1 Vollbild-1080p-PNG“, erkennt Overlay Studio das automatisch und wandelt ihn in P1-Flügel + gespiegelten P2-Flügel um, sodass nichts verzerrt wird!",
          "Nutze das Schloss-Symbol 🔒 auf jeder Grafikkarte, sobald sie sitzt, damit du beim Verschieben von Spielernamen nie versehentlich den Hintergrund verrückst."
        ]
      },
      {
        "id": "os-paso1-piezas-recolor",
        "icon": "🎨",
        "shortTitle": "Mehrteilig & Live-Umfärben",
        "title": "Mehrschichtige Teile & Live-Umfärben (Handschuh, Namensschatten, FT-Leiste, Nieten …)",
        "badge": "PRO-DESIGN · OHNE PHOTOSHOP",
        "diagram": "overlayStudioRecolorDiagram",
        "media": [
          {
            "src": "/assets/tutorials/os-recolor-modes.webp",
            "kind": "gif",
            "badge": "GIF · LIVE-PALETTEN",
            "caption": "Eine einzige eigene Scorebar live umgefärbt in Crimson, Obsidian Gold, Reina Purple, Emerald & EVO Navy dank 3D-Farbe + Farbverknüpfungen."
          }
        ],
        "what": "Ermöglicht das Hochladen getrennter PNG-Ebenen (z. B. Handschuh, Namensschatten-Leiste, mittige FT-Platte, Metallnieten) und das unabhängige Umfärben jedes einzelnen Teils – entweder in Overlay Studio ODER live während eines Turniers über Scorebars → Style Studio.",
        "steps": [
          "Blende in Photoshop/Canva alle anderen Ebenen aus und exportiere jedes färbbare Teil als eigenes transparentes PNG (z. B. glove_p1.png, name_shadow_p1.png, studs_p1.png, ft_bar.png).",
          "Klicke in Schritt 1 unter „🧩 Zusätzliches Grafikteil hinzufügen (Mehrteiliges Overlay)“ auf „+ 🪞 Seitenteil (P1+P2)“ für beidseitige Elemente (klont P1 → P2 automatisch!) oder auf „+ 🏆 Mittelteil“ für mittige Elemente.",
          "Benenne jedes Teil eindeutig (z. B. „Handschuh“, „Namensschatten“) und lege mit den Pfeilen ▲ / ▼ fest, welches Teil im Vordergrund liegt.",
          "Wähle pro Teil den Umfärbe-Modus: „🎨 3D-Farbe“ für schattierte/abgeschrägte Grafiken (behält das gesamte 3D-Volumen & Schatten!), „💧 Alpha-Füllung“ für flache Formen/Schatten, „🌈 Farbton (Hue)“ zum Verschieben eines Akzentstreifens auf dunkler Leiste oder „Original“ für unveränderte Grafik.",
          "Lege die „Scorebars-Farbverknüpfung“ fest: Binde Hauptplatten an 🔗 P1/P2 Primär, Hintergrundschatten an 🔗 Plattenfläche / Hintergrund, FT-Leisten an 🔗 Mitte / FT, eigenständige Teile an 🎛 Eigene Farbe oder metallische Logos/Nieten an 🔒 Original-Grafik behalten (nie einfärben)."
        ],
        "tips": [
          "Tipp für beste Ergebnisse beim Umfärben: Exportiere dein Basisteil in reinem Weiß, Hellgrau oder kräftig gesättigter Farbe – „🎨 3D-Farbe“ färbt selbst dunkle/schwarze schattierte Leisten sauber um und bewahrt dabei die Lichtreflexe!",
          "Sobald dein Overlay in Scorebars aktiv ist, erscheint JEDES sichtbare Grafikteil in der Chip-Leiste „🎨 Live-Farben für eigene Teile“: Klicke ein Teil in der Vorschau an, um seinen Chip cyanfarben hervorzuheben, färbe genau DIESES eine Teil unabhängig um (selbst bei aktiver Style-Studio-Verlaufs- oder Volltonpalette!), lösche einzelne Überschreibungen mit ✕, kopiere P1 → P2 oder klicke auf „💾 In Custom speichern“, um deinen neuen Look dauerhaft zu sichern!"
        ]
      },
      {
        "id": "os-paso1-inferiores",
        "icon": "🏷️",
        "shortTitle": "Schritt 1 · Event & Caster",
        "title": "Schritt 1 (Untere Platten): Eigene Event-Leiste & Kommentatoren-Bauchbinden",
        "badge": "OPTIONAL · AUTO-ERSATZ IN OBS",
        "media": [
          {
            "src": "/assets/tutorials/os-step1-lowerthirds.jpg",
            "kind": "img",
            "badge": "BAUCHBINDEN",
            "caption": "Lade in Schritt 1 eigene PNGs für Event-Leiste & Kommentatoren hoch: Live-Slots für Titel/Untertitel sowie Caster 1/2 werden automatisch unten auf der 1080p-Arbeitsfläche angelegt."
          }
        ],
        "what": "Optionale eigene Grafikplatten am unteren Rand des 1920×1080-Bildes für deine Turnier-Event-Leiste und die Kommentatoren-Bauchbinde, vollständig synchronisiert mit den Scorebars-Schaltern und dem Event-Leisten-Studio.",
        "steps": [
          "Scrolle in Schritt 1 nach unten zu „🏷️ Platten für Event-Leiste & 🎙️ Kommentatoren“.",
          "Ziehe dein Event-Leisten-PNG hinein oder lade es hoch (z. B. 600×84 px transparent) – Overlay Studio platziert es unten mittig und erzeugt automatisch Live-Textebenen für Event-Titel und Untertitel darin.",
          "Ziehe dein Kommentatoren-PNG hinein oder lade es hoch (z. B. 760×84 px transparent) – Slots für Name + @Handle von Caster 1 & Caster 2 werden automatisch darin angelegt.",
          "Schalte oben in der Studio-Werkzeugleiste „🏷️ Event testen“ und „🎙️ Caster testen“ ein, um die Textposition in der Vorschau zu prüfen und anzupassen (in Schritt 2 kannst du außerdem Event-Ticker, Event-Logo, Caster 3 oder Caster-Logo aktivieren!).",
          "Jede Platte besitzt eine eigene Leiste für 3D-Farbe / Alpha-Füllung / Farbton, sodass sie zu deiner Broadcast-Palette passt oder live auf eigene Farben der Event-Leiste reagiert."
        ],
        "tips": [
          "Smarter Auto-Ersatz: Wenn du KEINE eigene Platte für Event-Leiste oder Kommentatoren hochlädst, funktionieren die normalen integrierten Bauchbinden in OBS weiterhin automatisch.",
          "Überlappungsfreies Auto-Stapeln: Schaltest du Event-Leiste und Kommentatoren gleichzeitig in OBS ein, stapelt sich die Kommentatoren-Bauchbinde automatisch sauber über der Event-Leiste – und globale Skalierung oder Versatz der oberen Scorebar schieben untere Platten NIEMALS aus dem Bild!"
        ]
      },
      {
        "id": "os-paso2-elementos",
        "icon": "🧩",
        "shortTitle": "Schritt 2 · Live-Elemente",
        "title": "Schritt 2 (Elemente): Auto-Fit-Scanner, Live-Daten & Live-Spiegel-Ziehen",
        "badge": "SCHRITT 2 · PLATZIERUNG",
        "media": [
          {
            "src": "/assets/tutorials/os-step2-elements.jpg",
            "kind": "img",
            "badge": "SCHRITT 2 · SPIEGEL-DRAG",
            "caption": "Verschiebe oder skaliere eine beliebige P1-Box (blauer Rahmen) – P2 (violett gestrichelter Spiegelrahmen) richtet sich in Echtzeit symmetrisch aus!"
          }
        ],
        "what": "Wähle aus, welche Live-Broadcast-Daten auf deinem Overlay erscheinen (Namen, Spielstände, Runde, Flaggen, Länder-ISO, @Handles, Seeds, Charaktere, [W]/[L], Match Point, Logos & Bauchbinden-Texte) und ziehe sie direkt auf deine Grafiken.",
        "steps": [
          "Klicke auf die violette Schaltfläche „✨ Texte automatisch in Grafik einpassen“: Der Alpha-Scanner liest die exakten sichtbaren Pixel deiner PNG-Flügel aus und platziert Flaggen, Spielernamen, Spielstände und Runde in 1 Sekunde sauber darin.",
          "Aktiviere NUR die Elemente, die deine Scorebar wirklich nutzt (lass ungenutzte deaktiviert, damit dein HUD aufgeräumt bleibt).",
          "Ziehe jedes Element direkt auf der Arbeitsfläche (Canvas) in Position und passe die Größe an. Lass „🪞 Live-Spiegeln P1 ⇄ P2“ AN, damit das Ausrichten von P1 automatisch P2 spiegelt!",
          "Halte beim Ziehen Alt gedrückt, falls du einmal nur EINE Seite bewegen möchtest, ohne die andere zu verändern. Nutze die Pfeiltasten für 1-px-Feinjustierung (Shift + Pfeiltasten = 10 px) und Ctrl+Z zum Rückgängigmachen.",
          "Klicke auf das kleine Paletten-Symbol 🎨 neben einer Elementzeile, um direkt zu dessen Schriften und Farben in Schritt 3 zu springen."
        ]
      },
      {
        "id": "os-paso3-estilo",
        "icon": "✨",
        "shortTitle": "Schritt 3 · Stil, Maske & Stanzer",
        "title": "Schritt 3 (Stil): Eigene Schriften, Flügel-Flaggenmaske & Runden-Orb-Stanzer",
        "badge": "SCHRITT 3 · FEINSCHLIFF & SPEICHERN",
        "media": [
          {
            "src": "/assets/tutorials/os-step3-style.jpg",
            "kind": "img",
            "badge": "SCHRITT 3 · STEUERUNG",
            "caption": "Wähle ein beliebiges Element auf der Arbeitsfläche oder über die oberen Chips, um Schriften, Farben, Flügel-Schnittmasken, Runden-Orb-Aussparungen und das OBS-Intro anzupassen."
          },
          {
            "src": "/assets/tutorials/os-holepunch-flagclip.webp",
            "kind": "gif",
            "badge": "GIF · RUNDEN-ORB-STANZER",
            "caption": "Echtzeit-Runden-Orb-Stanzer (Hole Puncher): Stanze 100 % transparente Tekken-8-Kreise, Pillenfenster oder Rauten direkt durch dein PNG, ohne Photoshop erneut zu öffnen!"
          }
        ],
        "what": "Kontextsensitiver Stil-Editor: Klicke eine Textebene an, um Schriften/Farben/Konturen einzustellen, klicke auf Flagge oder Charakter, um sie pixelgenau an deine Flügel-Silhouette anzupassen oder schräg zuzuschneiden, oder klicke eine Grafik-Ebene an, um transparente Runden-Orb-Aussparungen auszustanzen!",
        "controls": [
          {
            "name": "🔤 Schriften & + Schrift hochladen (.TTF/.OTF/.WOFF2)",
            "desc": "Wähle eine integrierte Broadcast-Schriftart, eine eigene PC-Schriftart oder binde eine Schrift direkt in dein Custom Pack (eigenes Pack) ein. Auto-Fit (automatische Textanpassung) hält selbst extrem lange Tags lesbar."
          },
          {
            "name": "🎭 Auf Flügel-Grafik maskieren (Photoshop-Schnittmaske)",
            "desc": "Wähle eine Flaggen-/Avatar-Ebene und aktiviere diese Option: Die Flagge schneidet sich pixelgenau entlang der Kurven und Ränder deines Flügel-PNGs zu – mit optionalem Innenabstand (Inset) von 1–10 px."
          },
          {
            "name": "✂️ Schnittform-Presets & 4-Ecken-Canvas-Editor",
            "desc": "Schräge Flaggen sauber an (/ \\ Klinge, Trapez, Chevron, Hexagon) ODER klicke auf „✂️ 4 Ecken auf Canvas bearbeiten“, um jede Ecke frei zu ziehen (spiegelt automatisch P1 ⇄ P2!)."
          },
          {
            "name": "🕳️ Runden-Orb-Aussparungen (Hole Puncher)",
            "desc": "Wähle eine beliebige Flügel-/Grafikebene, um 100 % transparente Öffnungen auszustanzen (Tekken 8 3 ○, T8-Pillenfenster, SF6 2 ○, Raute, Quadrat) – mit Live-Reglern für X, Y, Radius und Abstand, ganz ohne Nacharbeit in Photoshop!"
          },
          {
            "name": "🎬 OBS-Eintrittsanimation & 💾 Overlay speichern",
            "desc": "Wähle, wie deine Scorebar in OBS einfährt (Flügel + Mitte von oben, Mitte aufziehen, Drop von oben, Zoom-Pop), teste mit ▶ Intro und klicke auf 💾 Overlay speichern, um deine Live-Karte zu aktualisieren."
          }
        ]
      },
      {
        "id": "os-lienzo-pruebas",
        "icon": "🖥️",
        "shortTitle": "Canvas, Schwarz/Weiß & Tests",
        "title": "Canvas-Werkzeugleiste: Kontrast-Hintergründe (Schwarz & Weiß), Hilfslinien & Stresstests",
        "badge": "QUALITÄTSPRÜFUNG",
        "media": [
          {
            "src": "/assets/tutorials/os-contrast-backdrops.webp",
            "kind": "gif",
            "badge": "GIF · KONTRAST & HILFSLINIEN",
            "caption": "Wechsle mit 1 Klick durch Tekken 8 → Vollflächig Weiß → Vollflächig Schwarz → HUD-Schutzzonen (mit cyanfarbenen Runden-Orbs) → Oberer HUD-Zoom, ohne dein gespeichertes Zielspiel zu verändern!"
          }
        ],
        "what": "Die Live-Prüfleiste direkt über der 1920×1080-Arbeitsfläche (Canvas), mit der du Ausrichtung, Alpha-Kanten, Kontrast und Grenzfälle im Live-Match testest, noch bevor du auf Sendung gehst.",
        "controls": [
          {
            "name": "🖼️ Hintergrund (7 Spiele + Transparent + ⬛ Schwarz + ⬜ Weiß)",
            "desc": "Teste über jedem der 7 echten Fighting Games, auf transparentem Raster zur Alpha-Kontrolle oder auf Vollflächig Schwarz / Vollflächig Weiß, um Schlagschatten, Glüheffekte und Textkontrast zu prüfen. Hilfs-Hintergründe überschreiben NIEMALS das Zielspiel deines Overlays."
          },
          {
            "name": "🔍 Oberer HUD-Zoom & 📐 HUD-Hilfslinien",
            "desc": "„Oberer HUD-Zoom“ zoomt tief in den oberen Scorebar-Streifen für pixelgenaues Ausrichten; „HUD-Hilfslinien“ blendet rote Spiel-HUD-Rahmen sowie cyanfarbene Runden-Orb-Kreise ein."
          },
          {
            "name": "🪞 Spiegeln AN · 🧲 Einrasten · ✏️ Langer Name · ⚡ +1 FX",
            "desc": "„Spiegeln“ hält P1 ⇄ P2 symmetrisch; „Einrasten“ richtet Kanten und Mitten magnetisch aus; „Langer Name“ prüft Auto-Fit mit extrem langen Tags; „+1 FX“ testet Punkte-Pop-Animationen live."
          },
          {
            "name": "🔥 MP testen · 🏷️ Event testen · 🎙️ Caster testen · ▶ Intro",
            "desc": "Vorschau-Schalter oben rechts, um Match-Point-Badges, untere Event-Leiste, Kommentatoren-Platte und die komplette OBS-Eintrittsanimation auf Abruf auszulösen."
          }
        ]
      },
      {
        "id": "os-modo-pro",
        "icon": "🛠️",
        "shortTitle": "Pro-Modus, WebM & .jsx",
        "title": "Pro-Modus (Ebenen): Manueller Z-Index, transparentes WebM, CSS & Photoshop-.jsx",
        "badge": "ERWEITERT · OPTIONAL",
        "media": [
          {
            "src": "/assets/tutorials/os-pro-mode.jpg",
            "kind": "img",
            "badge": "PRO-MODUS · EBENEN",
            "caption": "3-spaltiger Pro-Modus: vollständiger Ebenenstapel von vorn nach hinten links, Live-1080p-Arbeitsfläche in der Mitte und umfassender Inspektor für Ebenen, Mischmodi, Bedingungen und CSS rechts."
          }
        ],
        "what": "Vollständiger 3-spaltiger Ebenen-Editor für Motion-Designer und Power-User. Für normale PNG-Scorebars brauchst du ihn NICHT zwingend – wechsle jederzeit ohne Verlust zwischen ✨ Einfach-Modus und 🛠️ Pro-Modus.",
        "controls": [
          {
            "name": "+ 🎬 WebM-Video (VP9 Alpha)",
            "desc": "Lade transparente WebM-Animationen (als Endlosschleife oder beim Intro ausgelöst – z. B. leuchtende Rahmen, Energieleisten, Funken) direkt in deine Scorebar hoch."
          },
          {
            "name": "+ ▭ Formplatte / + 🔤 Text / + 🏳️ Flagge / + 🎨 Charakter",
            "desc": "Füge beliebig viele zusätzliche Ebenen mit exakten Werten für X/Y/B/H/Z/Neigung/Drehung/Deckkraft, über 30 Live-Datenbindungen, 28 Sichtbarkeitsbedingungen (z. B. nur wenn P1 in Winners [W] ist) und Mischmodi hinzu."
          },
          {
            "name": "🎨 Tab „Overlay & CSS“",
            "desc": "Schreibe eigene bereichsbezogene CSS-Regeln oder prüfe eingebettete eigene Schriften und Vorschau-Miniaturen."
          },
          {
            "name": "🧩 Export_to_FGC_Scorebars.jsx (Photoshop-Skript)",
            "desc": "1-Klick-Skript für Adobe Photoshop: Versehe Ebenen mit den Präfixen p1_, p2_, center_, text_ und wähle Datei → Skripten → Durchsuchen, um jedes Teil plus manifest.json automatisch zu exportieren."
          }
        ]
      },
      {
        "id": "os-usar-compartir",
        "icon": "🚀",
        "shortTitle": "Live schalten & .fgcpack.zip",
        "title": "In Scorebars live schalten, Style-Studio-Kompatibilität & Teilen als .fgcpack.zip",
        "badge": "LIVE IN OBS · TEILBAR",
        "media": [
          {
            "src": "/assets/tutorials/os-marcadores-live.jpg",
            "kind": "img",
            "badge": "LIVE IN SCOREBARS",
            "caption": "Volle Parität mit nativen Presets in Scorebars: gemeinsames Ziehen der P1-Flügel-Gruppe, unabhängige Live-Farben pro Teil (dunkle Flügel + Verlaufs-Handschuhe), cyanfarbener Chip für das gewählte Teil, ✕ Einzel-Reset und 💾 In Custom speichern."
          }
        ],
        "what": "Wie du dein eigenes Overlay mit 2 Klicks in OBS live schaltest, es in Scorebars exakt wie ein eingebautes Preset steuerst (zusammenhängendes Gruppen-Ziehen, unabhängige Farben pro Teil, 1-Klick-Werkswiederherstellung, 💾 In Custom speichern) und als portables .fgcpack.zip-Paket teilst.",
        "controls": [
          {
            "name": "✋ Zusammenhängendes Gruppen-Ziehen (wie native Presets)",
            "desc": "Wenn du ein beliebiges Teil von P1 ziehst, bewegt sich der GESAMTE P1-Flügel zusammen (Grafik + Handschuh + Flaggen + Name + Spielstand) mit Live-Spiegelung auf P2 (Alt halten für nur eine Seite; Doppelklick springt auf 0,0 zurück) – ohne jemals dein gespeichertes Studio-Layout zu verändern!"
          },
          {
            "name": "🎨 Unabhängige Live-Teilfarben + ✕ & ↺ Überschreibungen zurücksetzen",
            "desc": "Jedes sichtbare Grafikteil hat seinen eigenen Live-Farbchip (ein Klick auf das Teil in der Vorschau markiert den Chip cyanfarben). Färbe genau EIN Teil selbst über einer Style-Studio-Verlaufs- oder Volltonpalette um, ohne Nachbarteile zu beeinflussen; lösche einzelne Teile mit ✕, kopiere P1 → P2 oder betrachte die ungefärbte Rohgrafik mit ↺ Original-Grafik."
          },
          {
            "name": "↺ Sichere Werkswiederherstellung (Karte erneut klicken oder Theme zurücksetzen)",
            "desc": "Live-Anpassungen und Verschiebungen bleiben während eines Streams temporär und sicher. Ein erneuter Klick auf deine Custom-Karte unter Designs → Custom (oder auf ↺ Theme zurücksetzen / ↺ Pos. zurücksetzen) stellt sofort dein gespeichertes Overlay-Studio-Layout samt Farben wieder her."
          },
          {
            "name": "💾 In Custom speichern (✓ Custom überschreiben?)",
            "desc": "Gefällt dir die Live-Kombination, die du in Scorebars eingestellt hast? Klicke zweimal auf 💾 In Custom speichern (2-Klick-Sicherheitsbestätigung), um deine Teilfarben, Style-Studio-Verläufe, verschobenen Positionen und Schriften dauerhaft in dein eigenes Overlay zu übernehmen – ohne visuellen Sprung und mit sofort aktualisierter Seitenleisten-Vorschau!"
          }
        ],
        "steps": [
          "Klicke in Overlay Studio auf „💾 Overlay speichern“, damit dein Start-Layout und die Live-Miniaturvorschau in data/custom-overlays/ gespeichert werden.",
          "Wechsle zu Scorebars → Designs-Seitenleiste → klicke auf den Filter-Chip „🎨 Custom“ → klicke auf deiner Overlay-Karte auf „▶ Verwenden“. Fertig! OBS aktualisiert sich sofort über deine normale Browser-Quelle (in OBS unter „+“ → „Browser“) mit http://localhost:8787/.",
          "Passe alles frei live in Scorebars an: Ziehe ganze Flügel oder die Mitte als zusammenhängende Gruppen, wende Style-Studio-Paletten, Verläufe und FX an und überschreibe einzelne Teile unter „🎨 Live-Farben für eigene Teile“.",
          "Wenn du deine Live-Anpassungen dauerhaft behalten willst, klicke auf „💾 In Custom speichern“ → „✓ Custom überschreiben?“. Hast du nur experimentiert, klicke erneut auf deine Custom-Karte oder auf „↺ Theme zurücksetzen“, um sauber zum gespeicherten Stand zurückzukehren!",
          "Teile oder sichere dein Custom Pack (eigenes Pack) jederzeit: Klicke auf „📤 .zip exportieren“, um ein portables .fgcpack.zip (inkl. aller PNGs, WebMs, Schriften und gespeicherten Stile) herunterzuladen, das jeder mit 1 Klick über „📥 .zip importieren“ installieren kann."
        ],
        "tips": [
          "Sicher bei Updates: Deine eigenen Overlays liegen in data/custom-overlays/ und werden beim Aktualisieren von FGC Open Scorebars NIEMALS gelöscht.",
          "Denk daran: Das Positionieren einzelner Teile erfolgt im Overlay Studio; das Ziehen in Scorebars bewegt wie bei nativen Presets komplette zusammenhängende Gruppen."
        ]
      }
    ]
  }
];

  const DE_ENGINE_UI = {
  "modalTitle": "FGC Open Scorebars — Interaktives Tutorial-Center",
  "homeBtn": "🏠 Übersicht & Alle Module",
  "searchPlaceholder": "🔍 Suche nach Steuerelementen, OBS, Style Studio, 2×2, Pools, Daten synchronisieren...",
  "modulesHeading": "MODULE",
  "tocHeading": "IN DIESEM TUTORIAL",
  "what": "Was ist das?",
  "purpose": "Wofür ist das gedacht?",
  "steps": "So verwendest du es (Schritt für Schritt)",
  "modifies": "Was wird dadurch geändert?",
  "when": "Wann solltest du es nutzen?",
  "controls": "Echte Steuerelemente & Untermenüs",
  "tips": "Tipps & Best Practices",
  "warnings": "Warnungen & wichtige Hinweise",
  "copy": "Kopieren",
  "copied": "Kopiert!",
  "homeHeroTitle": "Meistere FGC Open Scorebars ohne Rätselraten",
  "homeHeroDesc": "Jedes Modul unten ist direkt anhand der echten Bedienelemente dokumentiert — inklusive komplettem End-to-End-Turnier-Playbook, OBS-Studio-Browser-Quelle-Diagrammen, Style-Studio-Guides und Praxisbeispielen.",
  "homePlaybookCta": "🎬 Hier starten: Komplettes Turnier- & Broadcast-Playbook →",
  "openModule": "Tutorial öffnen →",
  "searchTitle": "Suchergebnisse",
  "searchEmpty": "Keine Tutorial-Themen für diese Suche gefunden. Probiere Begriffe wie OBS, Style Studio, Flaggen-Überblendung, 2×2, Pools, Round Robin, Daten synchronisieren oder Presets.",
  "clearSearch": "Suche leeren",
  "backHome": "← Alle Tutorials",
  "startTour": "🎯 Spotlight-Tour starten",
  "prevMod": "← Vorheriges:",
  "nextMod": "Weiter →",
  "closeTip": "Tutorial schließen (deine Arbeit im Panel bleibt unverändert)",
  "checkReady": "Bereit",
  "topicsCount": "Themen",
  "checklistTitle": "Turniertag-Checkliste",
  "clickToEnlarge": "🔍 Zum Vergrößern klicken",
  "stepCount": "{n} Schritte"
};

  const DE_TOURS = {
  "ui": {
    "stepOfTemplate": "Schritt {i} von {n}",
    "prev": "← Zurück",
    "next": "Weiter →",
    "finish": "✅ Tour beenden",
    "fullGuide": "📖 Kompletter Guide & OBS",
    "close": "Tour beenden (Esc)",
    "keysHint": "Tasten ← / → · Esc zum Beenden"
  },
  "tours": {
    "scorebars": {
      "name": "Scorebars Spotlight-Tour",
      "steps": [
        {
          "idx": 0,
          "title": "Live-Vorschau & Direktbearbeitung",
          "body": "Sieh dir deine transparente 1920×1080-Scorebar über echten Gameplay-Mockups (Tekken 8, SF6, 2XKO, Smash...) an. Nutze 🎯 Bearbeiten zum Anklicken von Elementen, ✋ Ziehen zum Neupositionieren, 🪞 Spiegeln für Symmetrie, 📐 Hilfslinien für HUD-Abstände und ⬇ PNG zum Exportieren.",
          "tip": "Das Gameplay-Mockup hinter der Scorebar siehst du nur im Panel — es erscheint NIEMALS in OBS."
        },
        {
          "idx": 1,
          "title": "108 Scorebar-Designs (10 Spiele · 1v1 & 2v2)",
          "body": "Entdecke 108 HUD-kalibrierte Designs für 10 Fighting Games (inkl. Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, DBFZ, UMvC3 & GGST) + 🎨 Custom-Overlays aus dem Overlay Studio. Alle Designs bieten automatisches Auto-Fit für lange Namen, und du kannst jederzeit auf 💾 Speichern klicken, um deinen angepassten Look zu sichern.",
          "tip": "Wenn du ein offizielles Design auswählst, werden dessen Werkseinstellungen geladen — speichere eigene Anpassungen zuerst unter ★ Meine Presets!"
        },
        {
          "idx": 2,
          "title": "Synchronisierte Match-Auswahl & ⏮ Zurück / ⏭ Weiter",
          "body": "Sobald ein Turnier (Start.gg, Challonge, Parry.gg oder Demo) synchronisiert ist, öffnest du mit einem Klick auf diese Leiste eine visuelle Kartenliste mit Filtern für 📺 Stream, 🔥 Offen, ✅ Abgeschlossen oder 📋 Alle. Mit ⏮ Zurück kehrst du zum vorherigen Match samt exaktem Spielstand zurück!",
          "tip": "Das Laden eines Turnier-Matches überschreibt NIEMALS dein Scorebar-Design oder deine Farben."
        },
        {
          "idx": 3,
          "title": "Match-Cockpit & Schnell-Spiel-/Charakter-Packs",
          "body": "Deine Live-Match-Steuerung: Sponsor / Tag, Spielername, 💾 In DB speichern, 252 Länder- + 3.148 Regions- + 8 Piraten-/Meme-Flaggen, [W]/[L], übersichtliches „Charakter“-Dropdown (live synchronisiert mit der Schnellleiste für Aktives Spiel / Pack direkt darunter und dem Tab 📦 Charakter-Packs!), +1/-1 Punkte, ⇄ Seiten tauschen, Format und Inline-@Handle.",
          "tip": "Hotkeys bei Fokus: Alt+1 / Alt+2 (+1 Punkt), Alt+S (Tauschen), Alt+R (0-0 zurücksetzen), Alt+H (Ein-/Ausblenden)."
        },
        {
          "idx": 4,
          "title": "Rundensteuerung → Team Battle (+1/−1 & Team Match Point)",
          "body": "Direkt in der Rundensteuerung kannst du das Team-Battle-Scoreboard LIVE in Echtzeit ein- und ausblenden, Teampunkte mit 1 Klick hinzufügen/abziehen (+1 / −1) UND Team Match Point für Team A / Team B unabhängig im Auto-, Manuell- oder Aus-Modus schalten!",
          "tip": "Dein normales P1- / Rundensteuerungs- / P2-Cockpit bleibt auch bei aktivem Team Battle zu 100 % bedienbar!"
        },
        {
          "idx": 5,
          "title": "Eigenes Untermenü: 🛡️ Team-Battle-Scoreboard (6 Layouts & 9 Zonen)",
          "body": "Gestalte die Team-Tafel unabhängig: 6 Broadcast-Layouts, 3 visuelle Harmonie-Modi (passt sich automatisch an die aktive Scorebar an!), eine 9-Zonen-Positionskarte (3×3, standardmäßig ⬇ Unten Mitte) + direktes Ziehen per Maus in der Vorschau, eigene PC-Schriftarten, Oberfläche/Farben und Match-Point-FX.",
          "tip": "Nutze ⬇ Unten Mitte bei Tekken 8 oder SF6, damit die oberen Lebensbalken im Spiel zu 100 % frei bleiben — jede Änderung aktualisiert OBS live in Echtzeit!"
        },
        {
          "idx": 6,
          "title": "Style Studio → Farben & Oberfläche",
          "body": "Willkommen im Scorebars Style Studio! Unter Farben & Oberfläche aktivierst du Eigene Farben, wechselst Materialien (Verlauf, Einfarbig, Milchglas, Metallisch, Theme-Hintergrund), wendest 1-Klick-Paletten an und stimmst P1/P2/Mitte/Textfarben unabhängig ab.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Style Studio → Schriftarten & PC-Schriften",
          "body": "Wähle getrennte Schriftarten für Namen und Spielstand-Ziffern, passe Skalierung, Zeichenabstand, Großbuchstaben, Neigung und Schatten an — oder lade deine eigene .TTF/.OTF/.WOFF2-Turnierschrift hoch, damit sie global in Scorebars, VS Splash, Brackets & Ergebnissen verfügbar ist.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "Style Studio → Form & HUD-Geometrie",
          "body": "Stimme jeden Millimeter der Scorebar fein ab: Gesamtskalierung, Flügelabstand, Balkenhöhe, Klingen-Neigung, Größe und Stil der mittleren Rundenplatte, 6 Flaggen-Integrationsstile sowie das automatische Match-Point-Abzeichen.",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "Style Studio → Flaggen-Überblendung & Flagge ↔ Team-Logo",
          "body": "Forme mit einer Live-P1/P2-Minivorschau, wie Länder- und Regionsflaggen im Hintergrund in die Spielerplatten übergehen — und klappe unten das Untermenü „🏷️ Flagge ↔ Team- / Sponsor-Logo“ aus, um passende Spieler-Tags (z. B. UYU) automatisch mit lokalen Logos aus data/branding/ abzuwechseln!",
          "tip": ""
        },
        {
          "idx": 10,
          "title": "Style Studio → FX, Score-Pop & OBS-Einblendung",
          "body": "Konfiguriere eine automatische OBS-Szenen-Einblendverzögerung (ideal zur Abstimmung mit OBS-Stinger-Übergängen!), kombinierbare Leucht-/Glanz-/Rahmen-FX, Oberflächentexturen und „+1 Punkt“-Score-Pop-Animationen mit sofortigen ▶ Test-Buttons.",
          "tip": ""
        },
        {
          "idx": 11,
          "title": "Style Studio → Meine Presets & JSON-Backup",
          "body": "Speichere deinen kompletten visuellen Scorebar-Stil inklusive gezogener Positionen oder exportiere/importiere JSON-Dateien, um sie mit Co-Organisatoren zu teilen. Für kombinierte Pakete über ALLE 4 visuellen Module nutze „📦 Meine Presets“ in der oberen Kopfzeile.",
          "tip": ""
        },
        {
          "idx": 12,
          "title": "Caster & Event-Leiste (Bauchbinden)",
          "body": "Richte deine Event-Leiste (Titel, Untertitel, Ticker, Event-Logo-Studio) und bis zu 3 Caster / Hosts mit @Handles und Rollen ein — automatisch geschützt vor Überschneidungen untereinander oder mit dem unteren Smash-HUD.",
          "tip": ""
        },
        {
          "idx": 13,
          "title": "OBS-sicheres Audio & eigene SFX",
          "body": "16 integrierte Fighting-Game-SFX, eigene Audio-Uploads (MP3/WAV/OGG), 8 automatische Auslöser, Live-Soundboard, Preset-spezifische Pakete, spielereigene Signature-SFX und 3 OBS-Routing-Modi (garantiert ohne Doppelecho!).",
          "tip": "Denke daran, in OBS Studio bei deiner Browser-Quelle „Audio über OBS steuern“ zu aktivieren."
        },
        {
          "idx": 14,
          "title": "OBS-URLs, konfigurierbares OBS Live Dock (/dock.html) & Mobil-QR",
          "body": "Kopiere alle 5 OBS-Browser-Quelle-URLs (1920×1080), lege fest, welche Blöcke im kompakten OBS Live Dock (/dock.html — Queue, Gespeicherte Spieler, @Handle, Länder- + Regionsflaggen & Brackets-Karussell-Steuerung) erscheinen, oder scanne den Offline-QR-Code mit Smartphone/Tablet im lokalen WLAN!",
          "tip": "Du brauchst Schritt-für-Schritt-OBS-Screenshots? Klicke direkt unten auf „📖 Kompletter Guide & OBS“!"
        }
      ]
    },
    "vs": {
      "name": "VS Splash Spotlight-Tour",
      "steps": [
        {
          "idx": 0,
          "title": "Vorschau: 1v1 VS, Matchups 2×2 & 🛡️ Team Battle",
          "body": "Wechsle nahtlos zwischen ⚔️ 1v1 VS (Einzelmatch-Intro), 🧩 Matchups 2×2 (4-Match-Top-8-Übersicht) und 🛡️ Team Battle (komplette Team-Aufstellungen + aktives FT-Match). Klicke jedes Element direkt auf dem Canvas an, um es auszuwählen und zu bearbeiten, ziehe Porträts oder exportiere ein 1080p-PNG!",
          "tip": "Alle 3 Modi speichern ihre visuellen Einstellungen unabhängig — und Team Battle zeigt Änderungen lokal in der Vorschau an, ohne Live-OBS anzufassen, bis du auf Veröffentlichen klickst!"
        },
        {
          "idx": 1,
          "title": "54 integrierte VS-Designs (für 1v1, 2×2 & Team Battle!)",
          "body": "Wähle aus 54 Broadcast-Designs in den Kategorien Arcade, Tekken, Esports, Anime und Minimal. Jedes Design passt sich automatisch nicht nur an 1v1 und 2×2 an, sondern im Team-Battle-Modus auch an 🛡️ Team Battle!",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Visuelle synchronisierte VS-Match-Auswahl",
          "body": "Öffne diese Schublade, um ein beliebiges synchronisiertes Turnier-Match (Stream / Offen / Abgeschlossen / Alle) auszuwählen und an VS Splash 1v1 zu senden (ohne deine Live-Scorebar anzufassen!) — oder klicke auf 🧩 Top 8 anwenden (2×2), um das 4-Match-Board zu füllen.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "VS Style Studio → Hintergrund & Muster",
          "body": "Die komplette visuelle Anpassung von VS Splash findest du hier im VS Style Studio! Unter Hintergrund steuerst du den Hintergrund-Modus (Theme / Eigenes / Transparent), P1/P2-Split-Farben, Split-Geometrie (1v1) und animierte Muster.",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "VS Style Studio → 2×2-Board (4 Top-8-Matches)",
          "body": "Eigener Editor für Matchups 2×2: Wähle Runden-Presets (Top-8-Eröffnung, Viertelfinale, Finals oder 4 eigene Slots), würfle 8 Charaktere zufällig aus, passe Karten-/Spaltenfarben an und richte alle 8 Porträts global oder einzeln aus (Ziehen + Mausrad in der Vorschau!).",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "VS Style Studio → Rahmen & 4-Seiten-Randbänder",
          "body": "Passe Außenrahmen-Stile an (Arcade-Zähne, Cyber-Ecken, Doppelgold, Neonröhre...) und füge optional animierte stilisierte Randbänder oben, unten, links oder rechts mit doppelten P1/P2-Farben hinzu.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "VS Style Studio → Trenner & VS-Emblem (1v1)",
          "body": "Gestalte die animierte Mitteltrennlinie (X-Tape, Chevron-Strom, Energiestrahl, Blitz, Neigung, Geschwindigkeit) und das zentrale VS-Emblem (Flügel, Diamant, Hexagon, Comic-Burst, eigener Text, Skalierung & Leuchteffekt).",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "VS Style Studio → Platten & Flaggen (1v1)",
          "body": "Gestalte Spielernamensplatten (Oberfläche, Neigung, Ausrichtung, Größe), ordne interne Elemente neu an (Spielstand, Avatar, Flaggen) und blende Länder-/Regionsflaggen mit dem Flaggen-Hintergrund-Studio weich in die Platten ein.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "VS Style Studio → Charaktere, globales P1+P2-Framing & Karriere/Verlauf",
          "body": "Nutze das Feld 🌐 Beide Charaktere (P1 + P2 Global), um Zoom (50 %–260 %), gespiegeltes/paralleles horizontales X, vertikales Y & Spiegeln für beide Kämpfer gleichzeitig anzupassen, lade eigene 1v1-Bilder hoch oder wechsle zum Tab 🏅 Karriere & Verlauf für Start.gg-Karriere-Ergebnisse mit Event-Logos & Live-Turnier-Match-Verlauf!",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "VS Style Studio → 240+ Spiele-Packs, Ordner-Massenimport & Custom Packs",
          "body": "Lade Offline-Packs für über 240 offizielle Spiele herunter, lade einzelne eigene PNGs hoch, klicke auf 📁 Ordner importieren, um ganze Charakter-Ordner in einem Rutsch zu importieren, oder erstelle wiederverwendbare lokale Custom Packs für VS 1v1, 2×2, Ergebnisse & Scorebar!",
          "tip": ""
        },
        {
          "idx": 10,
          "title": "Team-Battle-Modus → Übersicht, Aktives Match & Klick-Auswahl",
          "body": "Wechsle im 🛡️ Team-Battle-Modus zwischen 📋 Übersicht (komplette Team-A- vs. Team-B-Aufstellungen + Gesamtstand) und ⚔️ Aktives Match (aktuelles 1v1-FT-Match mit dem Gesamtstand-Banner oben). Klicke JEDES Element direkt in der Vorschau an (Kopfzeile, Team A/B, Spielstand, Karten, Hintergrund) oder nutze die Schnell-Chips darunter, um sofort zu seinem Editor zu springen!",
          "tip": "Änderungen laufen lokal mit 60 fps in der Vorschau — Live-OBS bleibt zu 100 % sicher, bis du auf 🚀 Veröffentlichen klickst!"
        },
        {
          "idx": 11,
          "title": "Team Battle → 1️⃣ Match (Zwei Spielstände), 2️⃣ Teams & 3️⃣ Verlauf",
          "body": "Team Battle verwaltet ZWEI unabhängige Spielstände: (1) den Team-Gesamtstand oben (gewonnene Matches je Team) und (2) den individuellen FT-Spielstand darunter (+1/-1 für die aktiven Spieler). Sobald ein FT beendet ist, klicke auf ✅ Match-Ergebnis erfassen, um den Teampunkt zu vergeben & das nächste FT automatisch auf 0–0 zurückzusetzen! Bearbeite Teams/Flaggen/Logos/Ersatzspieler unter 2️⃣ Teams, korrigiere Fehler ohne Duplikate unter 3️⃣ Verlauf und schalte per 🚀 Veröffentlichen live.",
          "tip": "Daten werden automatisch zwischen Scorebars und VS Splash geteilt — gib Teams oder Spielstände niemals doppelt ein!"
        },
        {
          "idx": 12,
          "title": "Team Battle → 4️⃣ Design, 🏳️ Flaggen-Hintergrund, Kartenskalierung & PC-Schriften",
          "body": "In 4️⃣ Design & Farben stehen dir 5 aufgeräumte Unter-Studios zur Verfügung: 🎨 Themes & Sync mit 48 VS-Designs, 🏳️ Animierter Team-Flaggen-Hintergrund (duale Flaggen/Logos mit sanfter Überblendung & 5 Layouts), 📐 Echte Kartenskalierung, Geometrie & direktes Ziehen in der Vorschau, 🔤 Globale & elementweise Typografie mit eigenen PC-Schriften (.TTF/.OTF oder lokale Windows-Schriftart) sowie 🔥 Match Point & Presets! Außerdem erfasst ⬇ PNG exportieren ein exaktes 1:1-Team-Battle-Bild in 1920×1080, ohne Live-OBS zu berühren.",
          "tip": ""
        }
      ]
    },
    "brackets": {
      "name": "Brackets Spotlight-Tour",
      "steps": [
        {
          "idx": 0,
          "title": "4 Ansichten & 🛡️ Entwurf- vs. ⚡ Live-OBS-Modus",
          "body": "Wechsle zwischen 🏆 Bracket, 📊 Pools, 📋 Platzierungen & 👥 Teilnehmerliste. Im 🛡️ Entwurf-Modus stöberst du sicher, ohne Live-OBS zu unterbrechen, bis du auf 🚀 An OBS senden klickst; wechsle in den ⚡ Live-Modus, wenn jeder Klick OBS sofort aktualisieren soll!",
          "tip": "Nutze ↻ Alle Ansichten synchronisieren, um alle 4 Ansichten in OBS gleichzeitig zu aktualisieren (ideal bei getrennten OBS-Szenen!)."
        },
        {
          "idx": 1,
          "title": "Kontextleiste (Top 8 / 16 / 32 & Filter)",
          "body": "Diese Leiste passt sich automatisch an deine aktive Ansicht an: Top 8/16/32 + Winners/Losers + Pool-Herkunft im Bracket; Alle Pools / Einzelner Pool (Round-Robin-Tabelle + Matches ODER K.-o.-Baum) in Pools; Cut/Seiten/Scroll in Platzierungen; Spalten & GPU-Auto-Scroll in der Teilnehmerliste.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "17 Broadcast-Bracket-Designs",
          "body": "Wechsle zwischen 17 eigenständigen Esports-Layouts (CPT, EVO, TWT, EWC, Glass, SF6, Smash...) mit schärferer 100 %-Standardskalierung (bis zu 180 %) und universellem Auto-Fit — deine Bracket-Daten, Pools und Platzierungen bleiben immer vollständig erhalten.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Autonomer Präsentationsmodus / Karussell",
          "body": "Stelle eine selbstlaufende Pausen-Playlist zusammen, die zwischen Teilnehmerliste (mit Auf Scroll-Ende warten), Pools (Aktueller / Alle / Ausgewählte), Platzierungen und Bracket wechselt — inklusive 1-Klick-Presets (Pre-Show, Gruppenphase, Finalphase). Läuft autonom direkt in OBS und lässt sich live im Panel oder OBS Live Dock pausieren/überspringen!",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Operative Daten: Top-8-Match-Slots",
          "body": "Bearbeite jedes der 11 Top-8-Matches manuell (Spieler, Flaggen, Spielstände, Status, Sieger), sende ein Match direkt an Scorebar oder VS 1v1 oder aktiviere 🔒 Sperren, um manuelle Änderungen bei erneuten Turnier-Synchronisierungen zu schützen.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Operative Daten: Pools & Einzelner Pool / Baum",
          "body": "Prüfe oder bearbeite Gruppengrößen (4, 5, 6, 8+ Spieler), S-N-Bilanzen und Weiterkommens-Status manuell. Round-Robin-Pools zeigen eine klare Platzierungstabelle + Rundenplan; Eliminations-Pools rendern einen echten Pool-Bracket-Baum.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Operative Daten: Unbegrenzte Teilnehmerliste",
          "body": "Präsentiere ALLE Turnier-Teilnehmer (64, 128, 256+ ganz ohne Limit!) mit konfigurierbaren Spalten, Pool-/Status-/Suchfiltern, flüssiger GPU-Auto-Scroll-Geschwindigkeit & Pausen sowie der eigenen OBS-URL /brackets?mode=entrants.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Brackets Style Studio → Farben & Oberfläche",
          "body": "Die komplette visuelle Anpassung von Brackets ist im ✨ Style Studio vereint! Unter Farben & Oberfläche wählst du Theme / Eigener Verlauf / Transparent (für OBS-Kameras hinter dem Bracket) und überschreibst jede Palettenfarbe.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "Brackets Style Studio → Schriftarten & Layout",
          "body": "Wähle Kopfzeilen- & Textschriften (inklusive eigener PC-Schriften!), Textskalierung (76 %–180 %), Kopfzeilen-Stil, Match-Zellengeometrie (Scharf, Abgeschrägt, Angewinkelt, Glas, Abgerundet) sowie Stil und Stärke der Verbindungslinien.",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "Brackets Style Studio → FX & Event-Branding",
          "body": "Nutze ✨ Muster & FX für animierte Hintergründe und Einblend-Choreografie und passe hier unter 🏷️ Branding & Anzeige Titel, Ticker, Event-Logo-Studio & Skalierung sowie Sichtbarkeit von Flaggen/ISO/Seeds/Sponsoren an.",
          "tip": ""
        }
      ]
    },
    "results": {
      "name": "Ergebnisse Spotlight-Tour",
      "steps": [
        {
          "idx": 0,
          "title": "Vorschau, Sieger 1P, 4 Formate (16:9 / 4:5 / 1:1 / 9:16) & Ausschnitt",
          "body": "Aktiviere 👑 Sieger 1P für eine 1-Spieler-Champion-Präsentation, wechsle zwischen 16:9 (OBS), 4:5 (Feed), 1:1 (Quadrat) und 9:16 (Stories/Shorts), ziehe JEDES Charakterporträt + zoome per Mausrad und exportiere native hochauflösende PNGs!",
          "tip": ""
        },
        {
          "idx": 1,
          "title": "38 Ergebnis- & Sieger-1P-Designs in 13 Layouts",
          "body": "Filtere 38 Vorlagen (👑 Sieger 1P, Majors, SF6, Tekken, Anime, Minimal, 📱 Social, ★ Meine Presets) für Sieger-Showcase, Top 8, Top 4, Podium 3, Leiter, Editorial und Comic-Panels.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Live-Verknüpfung zu Turnier-Platzierungen",
          "body": "Hole dir live VORLÄUFIGE oder ENDGÜLTIGE Top-8- / Top-12-Platzierungen direkt von Start.gg oder Challonge — ohne jemals deine Brackets oder Scorebar zu verändern und bei 100 % Erhalt deiner Porträt-Ausschnitte!",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Operative Daten: Spieler, Multi-Charakter-Teams & Flaggen-Hintergründe",
          "body": "Richte alle 8 Render gleichzeitig über Globales Bild-Framing aus, schalte Top 12 anzeigen (9. × 4) ein, bearbeite Namen/Flaggen/Charaktere/@Handles oder klicke in einer beliebigen Zeile auf 🎯, um Multi-Charakter-Teams (2v2/3v3 wie KOF/DBFZ/UMvC3), Länder-/Meme-Flaggen als Kartenhintergrund mit Deckkraft und individuelles Karten-Framing hinzuzufügen!",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Ergebnisse Style Studio → Layout & Infos",
          "body": "Willkommen im Ergebnisse Style Studio! Unter Layout & Infos richtest du Spielerinfos aus, fügst gut lesbare Abdunkelungen (Scrims) hinzu, positionierst 1ST–8TH-Rangabzeichen, stimmst Kartenabstände ab und nutzt 1-Klick-Presets für Charakter-Bildfenster (Nahaufnahme / Ganzkörper / Breit links).",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Ergebnisse Style Studio → Formen & Farben",
          "body": "Überschreibe jede der 12 Layout-Architekturen, wähle Kartenformen & animierte Rahmen, passe den Hintergrund (Theme / Eigenes / Transparent), Akzent- & Champion-Gold an und schalte Krone, Sponsor, Handles, Seed & Teilnehmerzahl ein oder aus.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Ergebnisse Style Studio → FX & Muster",
          "body": "Choreografiere gestaffelte Einblend-Animationen (mit ms-Verzögerung zwischen den Karten), Umgebungsleuchten, sanfte Karten-Idle-Bewegung und animierte Hintergrundmuster.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Ergebnisse Style Studio → Kopfzeile & Render-Pack",
          "body": "Lege Event-Titel, Untertitel, Teilnehmerzahl und Datum/Fußzeile fest, wähle und skaliere dein Event-Logo über das Event-Logo-Studio und bestimme, welches Spiel- & Charakter-Render-Pack die Grafik speist.",
          "tip": ""
        }
      ]
    },
    "tournaments": {
      "name": "Turniere Spotlight-Tour",
      "steps": [
        {
          "idx": 0,
          "title": "Globale Sync-Leiste (Ebene 1 vs. OBS Live)",
          "body": "🔄 Daten synchronisieren lädt dein Turnier in den internen Ebene-1-Speicher, OHNE laufende OBS-Overlays zu verändern! Sobald du bereit bist, klicke einmal auf 🚀 Auf OBS anwenden — oder auf 🧹 Leeren beim Event-Wechsel.",
          "tip": ""
        },
        {
          "idx": 1,
          "title": "Start.gg, Challonge, Parry.gg oder Demo verbinden",
          "body": "Wähle Start.gg, Challonge, Parry.gg (unterstützt öffentliche & _manage-URLs sowie noch nicht gestartete Events) oder Demo, füge Event-URL & API-Token ein (standardmäßig nur im RAM, außer du aktivierst Token auf PC speichern) und klicke auf 🔌 Verbinden & Importieren. Spiel-Auto-Sync erkennt das Spiel automatisch in allen 4 Overlays!",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Geführter 4-Schritte-Organisator-Workflow",
          "body": "Folge den 4 nummerierten Schritten von Anfang bis Ende: 1 · Turnier importieren → 2 · OBS-Overlays vorbereiten (🚀 In Overlays laden erhält alle Designs!) → 3 · Live-Matches durchführen → 4 · Event wechseln / abschließen (🧹 atomarer sauberer Reset ohne Cache-Rückstände!).",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Stream-Queue, Filter & 1-Klick-Match-Laden",
          "body": "Wechsle Events, wenn dein Turnier mehrere Spiele umfasst, filtere Sets nach Stream-Queue / Offen / Abgeschlossen / Alle, suche nach jedem Spieler und klicke auf ▶ In Scorebar laden oder ⚔️ VS. Nutze ⏮ Zurück in der aktiven Match-Leiste, falls du jemals zurückgehen musst!",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Seeding- & Phasen-Manager",
          "body": "Wechsle zwischen Initialem Event-Seed und Phasen-Seed, steuere die Seed-Sichtbarkeit in Scorebar / VS Splash / Ergebnissen, durchsuche alle Teilnehmer und klicke jederzeit auf Live-Seeds (P1/P2) synchronisieren.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Match-Verlauf & Live-Direktvergleich (H2H)",
          "body": "Erfasst automatisch abgeschlossene Sets, zeigt den Live-Direktvergleich (H2H) für dein aktuelles P1-vs.-P2-Matchup an (und speist ihn in VS Splash ein) und lässt dich das komplette Event-Match-Protokoll als JSON oder CSV exportieren.",
          "tip": ""
        }
      ]
    },
    "overlay-studio": {
      "name": "Overlay Studio Spotlight-Tour",
      "steps": [
        {
          "idx": 0,
          "title": "Studio-Hub & Modul-Umschalter",
          "body": "Willkommen im Overlay Studio! In diesem Hub erstellst du neue eigene Scorebars, wechselst Module (Ergebnisse / Top 8 folgen bald), lädst 1080p-Basisreferenzen für alle 7 Spiele herunter und öffnest/verwaltest alle deine gespeicherten Overlays.",
          "tip": "Starte damit, NUR dein P1-Flügel-PNG hochzuladen — Overlay Studio klont und spiegelt es automatisch für P2!"
        },
        {
          "idx": 1,
          "title": "1080p-Basisreferenzen & HUD-Guides (7 Spiele)",
          "body": "Klicke hier, bevor du Photoshop oder Canva öffnest, um den exakten 1920×1080-Gameplay-Screenshot (Vorschau) ODER den transparenten HUD-Safe-Zone-Guide (mit Kreisen für Runden-Orbs) für jedes der 7 unterstützten Spiele herunterzuladen.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Schritt 1 · Grafik (Flügel, Zusatzteile & untere Platten)",
          "body": "Lade dein P1-Flügel-PNG hoch (spiegelt automatisch auf P2 mit unabhängiger 3D-Farbe / Alpha-Füllung / Farbton), füge weitere einfärbbare Teile hinzu (+ Seiten- / Mittelteil) oder lade eigene untere Platten für Event-Leiste & Caster hoch.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Schritt 2 · Live-Elemente & Auto-Fit-Scanner",
          "body": "Klicke auf ✨ Texte automatisch in Grafik einpassen, um Flaggen, Namen, Spielstand & Runde automatisch in deinen PNGs auszurichten, aktiviere nur die Daten, die dein Overlay braucht, und ziehe Felder mit Live-P1-⇄-P2-Spiegelung.",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Schritt 3 · Schriftarten, Flaggen-Zuschnitt & Lochstanzer",
          "body": "Klicke eine beliebige Ebene an, um Schriftarten & Farben anzupassen, schneide Flaggen pixelgenau auf die Silhouette deines Flügels zu (🎭 Auf Flügel-Grafik zuschneiden), stanze zu 100 % transparente Löcher für Runden-Orbs aus (🕳️ Lochstanzer) und wähle deine OBS-Einblend-Animation.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Canvas-Werkzeugleiste: Kontrast-Hintergründe, Hilfslinien & Live-Tests",
          "body": "Wechsle den Hintergrund zwischen allen 7 Spielen, Transparenzgitter, ⬛ Tiefschwarz oder ⬜ Reinweiß, um den Kontrast zu prüfen, ohne dein Zielspiel zu ändern. Teste 🔍 Oberer HUD-Ausschnitt, 📐 HUD-Hilfslinien, ✏️ Langer Name, 🔥 MP testen, 🏷️ Event testen & 🎙️ Caster testen!",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Pro-Modus, 1:1-Scorebars-Parität, Als Custom speichern & .zip",
          "body": "Wechsle jederzeit in den 🛠️ Pro-Modus für WebM-Video, Z-Index & CSS. Einmal gespeichert, verhält sich deine eigene Scorebar im Arbeitsbereich Scorebars 1:1 wie ein natives Preset (Gruppen-Ziehen, unabhängige Farben je Teil & 💾 In Custom speichern, um Live-Änderungen dauerhaft einzubacken) — oder teile sie per 📤 .zip exportieren!",
          "tip": ""
        }
      ]
    }
  }
};

  function applyLocalizedField(target, locVal, lang) {
    if (target == null || locVal == null) return;
    if (typeof target === 'object' && !Array.isArray(target) && ('en' in target)) {
      target[lang] = locVal;
      return;
    }
    if (Array.isArray(target) && Array.isArray(locVal)) {
      for (let i = 0; i < target.length && i < locVal.length; i++) {
        applyLocalizedField(target[i], locVal[i], lang);
      }
      return;
    }
    if (typeof target === 'object' && typeof locVal === 'object') {
      for (const k of Object.keys(locVal)) {
        if (k === 'id' || k === 'icon' || k === 'diagram' || k === 'src' || k === 'kind' || k === 'path' || k === 'raw' || k === 'tour') continue;
        if (k in target) {
          if (typeof target[k] === 'string' && typeof locVal[k] === 'string') {
            target[k] = { en: target[k], [lang]: locVal[k] };
          } else {
            applyLocalizedField(target[k], locVal[k], lang);
          }
        }
      }
    }
  }

  function injectIntoModules() {
    const mods = window.FGC_TUTORIAL_CONTENT?.MODULES;
    if (!Array.isArray(mods)) return;
    const byId = new Map(DE_MODULES.map(m => [m.id, m]));
    for (const mod of mods) {
      const deMod = byId.get(mod.id);
      if (!deMod) continue;
      applyLocalizedField(mod.shortTitle, deMod.shortTitle, 'de');
      applyLocalizedField(mod.badge, deMod.badge, 'de');
      applyLocalizedField(mod.title, deMod.title, 'de');
      applyLocalizedField(mod.summary, deMod.summary, 'de');
      if (Array.isArray(mod.topics) && Array.isArray(deMod.topics)) {
        const topicById = new Map(deMod.topics.map(t => [t.id, t]));
        for (const topic of mod.topics) {
          const deTopic = topicById.get(topic.id);
          if (!deTopic) continue;
          applyLocalizedField(topic, deTopic, 'de');
        }
      }
    }
  }

  window.FGC_TUTORIAL_LOCALES = window.FGC_TUTORIAL_LOCALES || {};
  window.FGC_TUTORIAL_LOCALES.de = { ui: DE_ENGINE_UI };

  window.FGC_TOUR_LOCALES = window.FGC_TOUR_LOCALES || {};
  window.FGC_TOUR_LOCALES.de = DE_TOURS;

  injectIntoModules();
})();
