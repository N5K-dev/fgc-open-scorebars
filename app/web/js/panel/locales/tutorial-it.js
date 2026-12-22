// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/* ============================================================================
 * FGC Open Scorebars — Italian (Italiano / it) Interactive Tutorials & Tours
 * Master Source: English (en)
 * Injects .it fields onto FGC_TUTORIAL_CONTENT.MODULES and registers Tour & UI copy.
 * ============================================================================ */
(function () {
  'use strict';

  const IT_MODULES = [
  {
    "id": "workflow",
    "icon": "🎬",
    "shortTitle": "Flusso broadcast completo",
    "badge": "INIZIA QUI · GUIDA COMPLETA",
    "title": "Guida completa al torneo e al broadcast (dall’inizio alla fine)",
    "summary": "Non sai come pianificare la tua diretta? Segui questa guida intuitiva passo dopo passo, dall’apertura di OBS alla pubblicazione del PNG finale della Top 8 — scoprendo come funzionano i punti, il Match Point, il passaggio al match successivo, il ritmo delle scene OBS, le Team Battle, il 2v2 Doubles e tutte le possibilità.",
    "topics": [
      {
        "id": "wf-prep",
        "icon": "🧰",
        "shortTitle": "0. Preparazione pre-diretta",
        "title": "Fase 0 — 15 minuti prima di andare live (Setup senza stress)",
        "badge": "PRIMA DELLA DIRETTA",
        "diagram": "liveBroadcastTimeline",
        "what": "La checklist esatta da completare una sola volta prima di cliccare «Avvia diretta» in OBS, così ogni design, ritratto personaggio, bandiera, effetto sonoro ed elenco del torneo è pronto offline.",
        "purpose": "Separa la preparazione creativa (scelta di grafica, loghi, font e pack personaggi) dalla gestione live della diretta (cliccare +1, cambiare scena, passare al match successivo).",
        "steps": [
          "Avvia Start_Scorebar.bat (tieni aperta la finestra del terminale) e verifica che il badge in alto a destra indichi «🟢 Server locale OK».",
          "In OBS Studio, crea 4–5 scene pulite a 1920×1080: (1) Gameplay con http://localhost:8787/ sopra Cattura gioco (Game Capture), (2) VS Splash con /vs.html, (3) Bracket/Pools con /brackets, (4) Risultati finali con /top8 e, facoltativamente, (5) Hub audio /audio.html. Lascia DESELEZIONATA l’opzione «Disattiva fonte quando non è visibile» su tutte.",
          "Comodità pro opzionale: aggiungi http://localhost:8787/dock.html (OBS Live Dock compatto, configurabile da OBS & LAN) oppure /panel.html come Dock browser personalizzato in OBS, OPPURE scansiona il codice QR in Scorebar → OBS & LAN da telefono o tablet.",
          "Nuovo nel pannello? Usa i selettori nell’intestazione in alto per ✨ Modalità Semplice / Completo, la procedura guidata 🚀 Avvio rapido 60s e il menu a discesa della lingua (EN / ES / JA / DE / FR / IT / PT).",
          "Scegli il gioco e l’identità visiva: seleziona il design Scorebar (108 design su 10 giochi tra cui DBFZ, UMvC3 e GGST), il design VS Splash (54 design), il design Bracket (17) e il design Risultati (38). Scegliere un gioco in Scorebar, VS Splash, Bracket o Risultati sincronizza automaticamente i pack personaggi e i badge del gioco su tutti e 4 gli overlay!",
          "In Scorebar → 📦 Pack personaggi (o VS Splash → Pack), clicca su Scarica Pack per il gioco attivo così tutti i ritratti dei personaggi si caricano in locale offline (istantanei e zero errori CORS).",
          "Salva l’intero look in un clic tramite «★ I miei Preset» (intestazione in alto) → Salva Pack Broadcast (oppure esporta/importa file JSON per condividere i preset con la community).",
          "Se usi Start.gg, Challonge o Parry.gg: apri Tornei, collega il tuo evento (Auto-Game Sync rileva il gioco automaticamente!), clicca «🔄 Sincronizza dati» e clicca «🚀 Carica negli overlay» una sola volta per precompilare Titolo evento, Logo ufficiale, Bracket, Classifica e Iscritti senza toccare i tuoi stili visivi."
        ],
        "tips": [
          "Vuoi fare le prove generali offline la sera prima? Vai su Tornei → ⚡ Demo (Offline), scegli il gioco, prova l’intero torneo e clicca «🧹 Pulisci torneo» quando hai finito!",
          "Se usi una transizione Stinger in OBS, imposta il corrispondente Ritardo ingresso (ms) in Scorebar → Studio Stile → FX e Ingresso così la Scorebar entra animata subito dopo la fine della transizione."
        ]
      },
      {
        "id": "wf-modes",
        "icon": "🧭",
        "shortTitle": "1. Scegli modalità evento",
        "title": "Fase 1 — Tutti e 4 i modi per gestire un evento (scegli quello adatto a te)",
        "badge": "4 WORKFLOW",
        "diagram": "broadcastModesMatrix",
        "what": "FGC Open Scorebars si adatta a 4 tipi distinti di evento dallo stesso pannello di controllo — e puoi persino combinarli nella stessa diretta.",
        "controls": [
          {
            "name": "🏆 A. Torneo ufficiale (Start.gg / Challonge)",
            "desc": "Ideale per bracket da 8 a 512+ giocatori. Elenco iscritti automatico, Pools (gironi Round Robin ed Eliminazione), Alberi dei gironi (Pool Tree), Bracket Top 32/16/8, Coda stream, Match successivo in 1 clic e invio diretto dei risultati."
          },
          {
            "name": "🎮 B. Locale / Weekly / Casual (100% manuale)",
            "desc": "Nessun token API richiesto. Salva una sola volta i giocatori abituali nel Database giocatori (tag, paese, regione, personaggio, avatar) e carica chiunque in 2 secondi dal menu a discesa Nome ▾. Modifica manualmente Bracket e Risultati Top 8 in qualsiasi momento."
          },
          {
            "name": "🛡️ C. Team Battle / Crew / Community",
            "desc": "Pensata per sfide Paese vs Paese, Regione vs Regione, Club vs Club o Crew Battle 5v5. Grandi pulsanti +1/−1 dedicati al punteggio del team (aggiornano in diretta la targhetta sulla Scorebar e la VS Splash), mentre la normale sezione P1/P2 qui sotto gestisce il singolo set FT."
          },
          {
            "name": "👥 D. 2v2 Doubles / Duo (SSBU e 2XKO)",
            "desc": "Scegli un qualsiasi design «2v2 / Doubles» nella barra laterale di Scorebar: i campi Compagno di squadra, 2° Campione e Fuse (2XKO), oppure le bandiere Paese/Regione del partner si sbloccano automaticamente."
          }
        ],
        "tips": [
          "Ogni modifica in Scorebar, VS Splash (Schermata VS), Team Battle e Risultati va LIVE su OBS in tempo reale (nessun clic su Pubblica). SOLO Bracket dispone dell’interruttore Modalità Bozza sicura, così puoi controllare altri gironi o tagli senza far lampeggiare OBS."
        ]
      },
      {
        "id": "wf-live-match",
        "icon": "🎮",
        "shortTitle": "2. Punti e match live",
        "title": "Fase 2 — Come funzionano punti, Match Point, lati, [W]/[L] e scorciatoie live",
        "badge": "GESTIONE LIVE",
        "diagram": "matchLoopDiagram",
        "what": "Tutto ciò che tocchi davvero mentre due giocatori si sfidano in diretta: assegnare o correggere punti, attivare il Match Point automatico, scambiare i lati, impostare [W]/[L] nelle Grand Finals e nascondere l’HUD.",
        "steps": [
          "Controlla giocatori e personaggi: verifica che P1 (Sinistra) e P2 (Destra) corrispondano allo schermo di gioco. Se i giocatori si sono seduti sui lati invertiti sul palco, premi «⇄ Scambia lati» (Alt+S) — scambia nomi, tag, bandiere, personaggi E punteggi in 1 clic (mantenendo automaticamente coerente l’invio dei risultati su Start.gg/Challonge!).",
          "Scegli Round e Formato: clicca un chip rapido del round (Pools, Top 16, Top 8, W. Semis, W. Finals, L. Finals, Grand Finals, GF Reset) e seleziona il Formato (FT2, FT3, FT5, BO3, BO5...).",
          "Come funziona il Match Point automatico (🔥): non devi MAI attivare il Match Point a mano! In base al Formato, il badge 🔥 e l’effetto sonoro compaiono automaticamente quando un giocatore è a 1 game dalla vittoria (FT2 = a 1 pt, FT3 = a 2 pt, FT5 = a 4 pt, FT10 = a 9 pt, BO3 = a 1 pt, BO5 = a 2 pt).",
          "Assegna i punti di ogni game in tempo reale: clicca i grandi pulsanti «+1 PUNTO P1» / «+1 PUNTO P2» (oppure premi Alt+1 / Alt+2). Hai sbagliato? Clicca «-1 Togli punto» (o Alt+Shift+1 / Alt+Shift+2). Devi riavviare il set? Clicca «↺ Azzera 0-0» (Alt+R).",
          "Grand Finals [W] / [L] e Bracket Reset: imposta il finalista Winners su [W] e il finalista Losers su [L]. Se il giocatore [L] vince il primo set, imposta entrambi i giocatori su [L], clicca il chip «GF Reset» e clicca «↺ Azzera 0-0»!",
          "Pause pulite e selezione personaggio: premi Alt+H (o «👁 Overlay ON/OFF» nella barra in alto) per nascondere in modo fluido la Scorebar durante schermate di caricamento o pause, e premi nuovamente Alt+H (o Alt+E per ripetere l’ingresso animato) quando inizia il gameplay."
        ],
        "controls": [
          {
            "name": "Alt + 1 / Alt + 2",
            "desc": "+1 Punto a Giocatore 1 / Giocatore 2 (aggiornamento OBS istantaneo + SFX)"
          },
          {
            "name": "Alt + Shift + 1 / 2",
            "desc": "Correzione -1 Punto per P1 / P2"
          },
          {
            "name": "Alt + S / Alt + R",
            "desc": "Scambia lati (P1 ⇄ P2) / Azzera punteggio a 0–0"
          },
          {
            "name": "Alt + H / Alt + E",
            "desc": "Mostra/Nascondi Scorebar in modo fluido / Ripeti ingresso animato in OBS"
          }
        ],
        "tips": [
          "Puoi disattivare il Match Point in qualsiasi momento con la casella «MATCH POINT» in Controllo Round se state giocando casual o esibizioni."
        ]
      },
      {
        "id": "wf-next-match",
        "icon": "⏭",
        "shortTitle": "3. Prossimo match e report",
        "title": "Fase 3 — Chiudere un set e passare al match successivo senza intoppi",
        "badge": "TRANSIZIONE LIVE",
        "what": "La sequenza esatta passo dopo passo tra la fine di un set e l’inizio del successivo — sia per tornei Start.gg / Challonge SIA per eventi manuali/offline.",
        "steps": [
          "1. Lascia respirare il punteggio finale in diretta per 3–5 secondi mentre i giocatori si stringono la mano.",
          "2. (Start.gg / Challonge) Se invii tu i risultati, clicca «📤 Invia risultato» nella Barra Match Attivo — conferma il vincitore e il Livello 1 si risincronizza automaticamente. Se un altro TO aggiorna il bracket dal tavolo, clicca semplicemente «🔄 Sincronizza dati» (oppure lascia attivo Auto-Sync 15s).",
          "3. Cambia scena in OBS USCENDO da Gameplay — passa alla scena «VS Splash» o alla scena «Bracket / Pools» mentre i caster commentano. (Non cambiare mai i nomi dei giocatori finché sei ancora sulla schermata di vittoria del gameplay!)",
          "4A. (Con Start.gg / Challonge) Apri il cassetto «🎯 Match sincronizzato» subito sotto l’anteprima (filtra per 📺 Stream o 🔥 Aperti), scegli il match successivo e clicca «✓ Applica match» — OPPURE clicca semplicemente «⏭ Prossimo in coda»! Clicca anche «⚔️ Invia a VS» (o caricalo in VS Splash) così la schermata VS mostra la sfida imminente.",
          "4B. (Manuale / Senza API) Salva eventuali nuovi giocatori con 💾, seleziona i prossimi due giocatori dal menu a discesa Nome ▾ del Database giocatori (bandiere, sponsor, personaggio e avatar si compilano da soli!), clicca «↺ Azzera 0-0» e tocca il nuovo chip Round.",
          "5. Annullamento salvavita — «⏮ Prec.»: hai cliccato Prossimo troppo presto o dimenticato di correggere/inviare l’ultimo set? Clicca «⏮ Prec.» per tornare subito al match precedente con il punteggio ESATTO ripristinato!",
          "6. Appena i giocatori si siedono e scelgono i personaggi, torna in OBS alla scena Gameplay — la tua Scorebar entra pulita sullo 0–0, pronta per il nuovo set!"
        ],
        "tips": [
          "Caricare un match di torneo da Start.gg / Challonge NON tocca mai tema, colori, font o posizioni trascinate della tua Scorebar.",
          "Usa il pulsante 🔒 Blocca nella Barra Match Attivo se vuoi evitare che qualcuno sovrascriva per sbaglio il match in corso."
        ]
      },
      {
        "id": "wf-between-matches",
        "icon": "📺",
        "shortTitle": "4. Ritmo scene OBS",
        "title": "Fase 4 — Tra un match e l’altro: VS Splash (1v1 / 2×2), Pools, Bracket e Iscritti",
        "badge": "RITMO BROADCAST PRO",
        "diagram": "bracketsFlowDiagram",
        "what": "Come sfruttare tutti e 4 i moduli visivi durante pause e cambi di fase affinché la tua diretta appaia sempre viva e informativa.",
        "controls": [
          {
            "name": "👥 Pre-diretta → Elenco iscritti (/brackets?mode=entrants)",
            "desc": "Prima dell’inizio delle Pools (gironi), mostra la lista completa di TUTTI i partecipanti registrati (32, 64, 256+) con scorrimento automatico GPU fluido mentre i caster parlano dei favoriti e dei seed."
          },
          {
            "name": "📊 Durante le Pools → Pools (gironi) e Albero girone (/brackets?mode=pools-groups)",
            "desc": "Mostra tutte le tabelle Round Robin o i gironi a eliminazione affiancati, oppure fai zoom su un singolo Albero girone. In Bracket, usa 🛡️ Modalità Bozza per controllare gli aggiornamenti in privato e clicca 🚀 Invia a OBS solo quando sei pronto."
          },
          {
            "name": "⚔️ Prima di ogni set → VS Splash 1v1 (/vs.html)",
            "desc": "Mostra la card 1v1 a schermo intero con i render dei personaggi (o foto personalizzate caricate!), bandiere, sponsor e storico testa a testa mentre i giocatori collegano i controller."
          },
          {
            "name": "🧩 Ingresso Top 8 → Matchups 2×2 (/vs.html?mode=matchup-2x2)",
            "desc": "Clicca «Matchups 2×2» in VS Splash e premi «🧩 Carica Top 8» per mostrare tutti e 4 i set d’apertura della Top 8 (Winners Semis + Losers R1 = 8 giocatori!) in un’unica schermata ad alto hype."
          },
          {
            "name": "🏆 Tra i set di Top 16 / Top 8 → Bracket live (/brackets)",
            "desc": "Clicca «🔄 Sincronizza dati» → «✓ Applica Top 8 / Top 16» → «🚀 Invia a OBS» così gli spettatori vedono il bracket aggiornato dopo ogni eliminazione. I Bracket Redemption vengono esclusi automaticamente!"
          },
          {
            "name": "📋 Riepilogo a metà evento → Classifica (/brackets?mode=top16-table)",
            "desc": "Mostra la classifica attuale Top 8/16/32/64 con badge automatico «CLASSIFICA PROVVISORIA» durante l’evento e «CLASSIFICA FINALE UFFICIALE» al termine."
          }
        ]
      },
      {
        "id": "wf-team-battle",
        "icon": "🛡️",
        "shortTitle": "5. Guida Team Battle",
        "title": "Fase 5 — Gestire una Team Battle / Crew Battle (zero confusione)",
        "badge": "TEMPO REALE · 1 CLIC",
        "what": "Guida completa e semplicissima per gestire sfide Paese vs Paese, Regione vs Regione, Club vs Club o Crew Battle 5v5 tra Scorebar e VS Splash in tempo reale.",
        "steps": [
          "1. Attiva Team Battle: dentro Scorebar → Controllo Round, spunta «🛡️ Tabellone Team Battle». La targhetta del punteggio collettivo appare subito su OBS (in basso al centro per impostazione predefinita, così non copre mai le barre vita!).",
          "2. Configura entrambi i team (una sola volta): clicca la scheda «🛡️ Team». Inserisci il Titolo evento e «Primo a quante vittorie?» (es. 5). Per Team A e Team B imposta Nome, Tag breve, Bandiera Paese/Regione o Logo personalizzato e 2 Colori.",
          "3. Aggiungi i giocatori rapidamente: digitali a mano OPPURE passa a «📋 Database giocatori» (filtra per Regione/Paese in 1 clic e premi + Aggiungi!). Clicca «▶ Gioca» su chi scende in campo per primo.",
          "4. Conosci gli UNICI due controlli del punteggio (non confonderli mai!):\n   • GRANDI PULSANTI COLORATI «+1 ESP» / «+1 FRA» (nella barra Team Battle in alto O dentro Controllo Round) = PUNTEGGIO TEAM (punti collettivi). Hai fatto un errore? Clicca «−1».\n   • GRANDI PULSANTI ARANCIONE/VIOLA «+1 PUNTO P1» / «+1 PUNTO P2» (nel normale pannello Scorebar qui sotto) = SET FT INDIVIDUALE attualmente in corso.",
          "5. Quando un giocatore vince il proprio FT: clicca semplicemente «+1 ESP» (o «+1 FRA»)! Quel team riceve +1 punto live su OBS, il match viene registrato in Cronologia e il punteggio FT individuale si azzera automaticamente a 0–0.",
          "6. Fai entrare il giocatore successivo: clicca il pulsante «⏭» subito accanto al menu a discesa del giocatore attivo (oppure scegli chiunque dal menu). Nome, sponsor, bandiere e personaggio si caricano subito nella Scorebar!",
          "7. Tra un match e l’altro su VS Splash: imposta VS Splash su «🛡️ Team Battle» per mostrare «📋 Panoramica» (formazioni complete + chi ha vinto/perso) oppure «⚔️ Match attivo» (riflettore 1v1) con sfondi animati a bandiera team ed Esporta PNG 1920×1080 in 1 clic!"
        ],
        "tips": [
          "Vuoi cambiare la posizione sullo schermo della targhetta Team Battle? Apri la scheda inferiore «🛡️ Tabellone Team Battle» → scegli uno dei 6 layout e clicca una delle 9 zone dello schermo (oppure trascinala direttamente sull’anteprima con il mouse!)."
        ]
      },
      {
        "id": "wf-closing",
        "icon": "🏅",
        "shortTitle": "6. PNG Top 8 e chiusura",
        "title": "Fase 6 — Chiusura Grand Finals, PNG social Top 8 / Vincitore e reset pulito",
        "badge": "POST-DIRETTA",
        "diagram": "resultsFormatsDiagram",
        "what": "Come chiudere la tua diretta come un major — mostrando Top 8 e Campione live su OBS, esportando PNG pronti per Twitter/Instagram, salvando la cronologia match e facendo un reset pulito per il prossimo evento.",
        "steps": [
          "1. Sincronizzazione finale: una volta inviato il risultato delle Grand Finals, clicca «🔄 Sincronizza dati» un’ultima volta così la classifica finale passa da PROVVISORIA a FINALE UFFICIALE.",
          "2. Carica i risultati finali: apri la scheda Risultati e clicca «✓ Applica classifica» — dal 1° all’8° posto (o al 12°) si compilano automaticamente con tag, paesi, regioni e personaggi, mantenendo intatto il tuo design visivo.",
          "3. Mostra live su OBS: passa alla scena Risultati (/top8) in 16:9 per celebrare la Top 8 — oppure scegli uno dei 6 design dedicati «👑 Vetrina 1 Giocatore / Vincitore» per mettere sotto i riflettori il Campione!",
          "4. Esporta le grafiche social in 10 secondi: trascina ogni ritratto personaggio per inquadrarlo al meglio, cambia formato in 4:5 (1080×1350 per X/Instagram), 1:1 (Quadrato) o 9:16 (Stories/Reels) e clicca «⬇ Esporta PNG»!",
          "5. (Facoltativo) Esporta la cronologia match: in Tornei → Cronologia, esporta il registro completo in CSV/JSON di ogni match giocato in diretta.",
          "6. Reset pulito per l’evento successivo: clicca «🧹 Pulisci torneo» → «Pulisci completamente il torneo (Consigliato)» per rimuovere vecchi giocatori, bracket, pools e loghi automatici conservando al 100% design, preset salvati, SFX e Database giocatori!"
        ],
        "checklist": [
          {
            "id": "wf_srv",
            "label": "Pre-diretta: Start_Scorebar.bat in esecuzione + scene OBS 1920×1080 pronte («Disattiva fonte quando non è visibile» OFF)"
          },
          {
            "id": "wf_packs",
            "label": "Pre-diretta: Design del gioco scelto + Pack personaggi scaricato offline + SFX audio testati"
          },
          {
            "id": "wf_sync",
            "label": "Pre-diretta: Start.gg / Challonge collegato e caricato una volta (oppure Database giocatori / team Team Battle pronti)"
          },
          {
            "id": "wf_live",
            "label": "Live: Passa sempre a VS Splash / Bracket in OBS PRIMA di caricare i giocatori del match successivo"
          },
          {
            "id": "wf_close",
            "label": "Post-diretta: Classifica finale applicata, PNG Top 8 / Vincitore esportato e Pulisci torneo eseguito"
          }
        ]
      }
    ]
  },
  {
    "id": "obs",
    "icon": "🚀",
    "shortTitle": "Setup OBS Studio",
    "badge": "INIZIA QUI · OBS STUDIO",
    "title": "Integrazione con OBS Studio e Avvio rapido",
    "summary": "Guida visiva passo dopo passo per aggiungere tutti e 5 gli overlay di FGC Open Scorebars in OBS Studio a 1920×1080, configurare transizioni di scena senza sfarfallii, integrare il Pannello di controllo come Dock OBS e seguire la checklist del giorno del torneo.",
    "topics": [
      {
        "id": "obs-browser-source",
        "icon": "🌐",
        "shortTitle": "Aggiungi Fonti browser",
        "title": "Passaggio 1 — Aggiungi le Fonti browser in OBS Studio (1920×1080)",
        "badge": "ESSENZIALE",
        "diagram": "obsBrowserProps",
        "what": "Ogni modulo di FGC Open Scorebars genera una pagina web trasparente a 1920×1080 servita in locale dal tuo PC (http://localhost:8787). OBS le carica tramite Fonti browser.",
        "purpose": "Collega le grafiche della tua diretta al Pannello di controllo in tempo reale con zero latenza cloud, nessun green screen/chroma key e piena indipendenza anche se la scheda del pannello viene chiusa.",
        "steps": [
          "Avvia il server locale con Start_Scorebar.bat (tieni aperta la finestra del terminale per tutta la durata della diretta).",
          "In OBS Studio, seleziona la tua scena Gameplay, clicca su «+» in Fonti → Browser (nel menu «+» di OBS la Fonte browser compare come «Browser») e chiamala «FGC Scorebar».",
          "Incolla http://localhost:8787/ in URL, imposta Larghezza su 1920 e Altezza su 1080.",
          "Spunta «Controlla audio tramite OBS» se desideri avere i cursori degli SFX nel Mixer audio di OBS.",
          "Lascia DESELEZIONATA l’opzione «Disattiva fonte quando non è visibile» affinché le transizioni di scena restino istantanee e prive di sfarfallii.",
          "Posiziona la fonte Scorebar SOPRA la fonte Console / Cattura gioco (Game Capture) e clicca OK."
        ],
        "urls": [
          {
            "label": "1. Scorebar + Barra evento + Caster",
            "path": "/",
            "note": "Posiziona sopra Cattura gioco (1920×1080)"
          },
          {
            "label": "2. VS Splash (1v1, Matchups 2×2 e Team Battle)",
            "path": "/vs.html",
            "note": "Blocca una modalità specifica con ?mode=1v1, ?mode=matchup-2x2 o ?mode=team-battle"
          },
          {
            "label": "3. Bracket, Pools (gironi), Classifica ed Elenco iscritti",
            "path": "/brackets",
            "note": "Blocca le scene con ?mode=top8-de, ?mode=pools-groups, ?mode=top16-table o ?mode=entrants"
          },
          {
            "label": "4. Risultati finali (Grafica Top 8 / Top 12)",
            "path": "/top8",
            "note": "1920×1080 per diretta 16:9 (esportazione 4:5 tramite pulsante PNG)"
          },
          {
            "label": "5. Hub audio e SFX dedicato (Facoltativo)",
            "path": "/audio.html",
            "note": "Canale unico nel Mixer OBS per tutte le scene quando il routing è impostato su Hub dedicato"
          }
        ],
        "tips": [
          "Usa il pulsante «📋 URL» su VS Splash o Bracket per copiare un URL bloccato su una modalità specifica (es. /brackets?mode=entrants) e creare così scene OBS dedicate.",
          "Ogni overlay ascolta /api/state tramite Server-Sent Events (SSE) — le modifiche si propagano in pochi millisecondi."
        ],
        "warnings": [
          "Non impostare mai Larghezza/Altezza inferiori a 1920×1080 nelle proprietà della Fonte browser — se il tuo canvas è a 720p, mantieni la fonte a 1920×1080 e premi Ctrl+F in OBS per adattarla allo schermo in modo pulito.",
          "Se usi una transizione Stinger in OBS, imposta il corrispondente Ritardo ingresso (ms) in Scorebar → Studio Stile → FX e Ingresso così la Scorebar entra animata subito dopo la fine dello stinger."
        ]
      },
      {
        "id": "obs-scenes-dock",
        "icon": "📺",
        "shortTitle": "Scene, Dock e scorciatoie",
        "title": "Passaggio 2 — Scene OBS consigliate, Dock personalizzato e scorciatoie",
        "diagram": "obsSceneStack",
        "what": "Un flusso di lavoro OBS multi-scena abbinato al Dock browser personalizzato integrato, così puoi gestire punteggi, schermate VS, bracket e code del torneo direttamente dentro OBS Studio.",
        "purpose": "Elimina il continuo Alt-Tab durante i set live e ti consente di passare in modo pulito da Gameplay → VS Splash → Bracket/Pools → Risultati con animazioni di ingresso da broadcast.",
        "steps": [
          "Nel menu in alto di OBS Studio, apri Dock → Dock browser personalizzati.",
          "Per un dock operatore super compatto dentro OBS, crea un dock chiamato «FGC Live Dock» con URL http://localhost:8787/dock.html — personalizza quali sezioni mostrare (Punteggi, Menu giocatore, @Handle, Bandiere Paese + Regione, Coda torneo, Play/Pausa/Avanti del Carosello Bracket) in Scorebar → OBS & LAN.",
          "Per l’editor visivo completo dentro OBS, aggiungi http://localhost:8787/panel.html (su larghezze ridotte la barra laterale Design si trasforma automaticamente in una scheda).",
          "In alternativa, apri il Pannello di controllo o l’OBS Live Dock da telefono o tablet usando il codice QR in Scorebar → OBS & LAN."
        ],
        "controls": [
          {
            "name": "Alt + 1 / Alt + Shift + 1",
            "desc": "+1 / -1 Punto per Giocatore 1 (quando il pannello è attivo)"
          },
          {
            "name": "Alt + 2 / Alt + Shift + 2",
            "desc": "+1 / -1 Punto per Giocatore 2"
          },
          {
            "name": "Alt + S",
            "desc": "Scambia lati P1 ⇄ P2 (nomi, sponsor, bandiere, personaggi, punteggi)"
          },
          {
            "name": "Alt + R",
            "desc": "Azzera i punteggi del match a 0 - 0"
          },
          {
            "name": "Alt + H",
            "desc": "Mostra / Nascondi in modo fluido l’overlay Scorebar in OBS"
          },
          {
            "name": "Alt + E",
            "desc": "Ripeti live la coreografia della transizione d’ingresso in OBS"
          }
        ],
        "urls": [
          {
            "label": "URL compatto OBS Live Dock (Consigliato)",
            "path": "/dock.html",
            "note": "Configurabile in OBS & LAN · Coda, Bandiere, Giocatori e Carosello"
          },
          {
            "label": "URL Dock Pannello di controllo completo",
            "path": "/panel.html",
            "note": "OBS → Dock → Dock browser personalizzati"
          }
        ],
        "checklist": [
          {
            "id": "server",
            "label": "Start_Scorebar.bat è in esecuzione e il badge nell’intestazione in alto mostra «Server locale OK»"
          },
          {
            "id": "sources",
            "label": "Scorebar (/), VS (/vs.html), Bracket (/brackets) e Risultati (/top8) aggiunti in OBS a 1920×1080"
          },
          {
            "id": "shutdown",
            "label": "«Disattiva fonte quando non è visibile» è DESELEZIONATA su tutte le Fonti browser"
          },
          {
            "id": "audio",
            "label": "Modalità di routing audio selezionata in Audio e SFX e verificata con «🔊 Testa e sblocca audio»"
          },
          {
            "id": "packs",
            "label": "Pack personaggi del gioco attivo scaricato offline in VS Splash → Studio Stile → Pack"
          },
          {
            "id": "trn",
            "label": "Start.gg / Challonge collegato, Sincronizza dati verificato e «🚀 Carica negli overlay» testato"
          }
        ]
      }
    ]
  },
  {
    "id": "scorebars",
    "icon": "🎛",
    "shortTitle": "Scorebar",
    "badge": "SCHEDA 1 · HUD MATCH LIVE",
    "title": "Scorebar — Guida completa al broadcast",
    "summary": "Padroneggia tutti i 108 design di Scorebar su 10 famiglie di picchiaduro (tra cui Tekken 8, SF6, 2XKO, Fatal Fury: CotW, Smash, Avatar, MK1, DBFZ, UMvC3 e GGST), Auto-Fit (adattamento automatico testo) universale per nomi lunghi, Pack gioco e personaggi rapidi, alternanza Bandiera ↔ Logo team/sponsor, targhetta Team Battle in tempo reale, Studio Stile, esportazione/importazione JSON de I miei Preset, Audio e SFX e OBS Live Dock/LAN.",
    "topics": [
      {
        "id": "sb-designs",
        "icon": "🎨",
        "shortTitle": "Design Scorebar",
        "title": "Libreria design Scorebar (108 design · 10 profili gioco + 🎨 Personalizzati)",
        "what": "Una libreria scorrevole sul lato destro con 108 Scorebar da broadcast integrate calibrate sull’HUD di Tekken 8, Street Fighter 6, 2XKO, Fatal Fury: CotW, Super Smash Bros. Ultimate, Avatar Legends, Mortal Kombat 1, Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 e Guilty Gear -Strive- — più le tue Scorebar personalizzate create in Overlay Studio. Tutti i design includono l’Auto-Fit (adattamento automatico testo) per nomi lunghi, così tag e sponsor estesi non vengono mai tagliati con «...».",
        "purpose": "Ti permette di adattarti alla geometria esatta delle barre vita e all’energia visiva del gioco in diretta con un solo clic, senza dover allineare manualmente i riquadri sopra le barre dell’energia.",
        "steps": [
          "Usa il menu a discesa Gioco (Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, Universale) oppure digita parole chiave nel campo Cerca.",
          "Filtra con i chip categoria: Tutti, 🎨 Personalizzati, ★ I miei Preset, 👤 1v1, 👥 2v2 / Doubles, ⚡ Lame, Personaggi o Minimal.",
          "Clicca su qualsiasi card di design integrato o Personalizzato per applicare subito layout di fabbrica, tipografia e colori salvati sia sull’Anteprima sia su OBS (ricliccare una card attiva ripristina in modo pulito la sua base salvata).",
          "Riduci la barra laterale con «✕» su schermi piccoli o Dock OBS — si sposta automaticamente nella scheda «🎨 Design»."
        ],
        "modifies": "Modifica state.theme e applica i valori predefiniti di fabbrica del design (geometria, profilo HUD, colori predefiniti, font e modalità layout 1v1 o 2v2). Non cancella mai nomi o punteggi dei giocatori.",
        "when": "Esempio: passaggio da Tekken 8 Singles a 2XKO Duos — seleziona «2XKO» e filtra per «👥 2v2 / Doubles» affinché gli slot partner e lo spazio per la doppia barra vita si attivino automaticamente.",
        "tips": [
          "Scegli i design «Personaggi» quando vuoi mostrare i ritratti dei personaggi integrati nell’HUD; scegli «Minimal» quando il gioco ha già un HUD superiore molto ricco.",
          "Prima di provare un design ufficiale nuovo dopo molte personalizzazioni, clicca «💾 Salva» in cima alla barra laterale per conservare il tuo look in ★ I miei Preset."
        ]
      },
      {
        "id": "sb-preview",
        "icon": "👁️",
        "shortTitle": "Anteprima live",
        "title": "Anteprima interattiva e controlli diretti sul canvas",
        "what": "Un monitor broadcast 16:9 dal vivo che incorpora index.html?preview=1 sopra schermate reali di gameplay selezionabili (Tekken 8, SF6, 2XKO, Smash, ecc.) per verificare l’allineamento sull’HUD prima di andare live.",
        "purpose": "Ti permette di cliccare qualsiasi elemento della Scorebar per aprire subito i relativi controlli, oppure di trascinare e ridimensionare ali, piastra centrale, Barra evento e Caster direttamente sullo schermo.",
        "controls": [
          {
            "name": "Selettore sfondo (Tekken 8 / SF6 / ...)",
            "desc": "Sfondo di simulazione gameplay visibile solo nel pannello dietro la Scorebar trasparente per verificare che non copra le barre vita (non appare mai in OBS!)."
          },
          {
            "name": "🎯 Modifica",
            "desc": "Attiva il clic-per-ispezionare: cliccando su P1, P2, Round, Bandiere, Barra evento o Caster si apre la scheda corrispondente di Studio Stile o del pannello."
          },
          {
            "name": "✋ Trascina",
            "desc": "Ti permette di trascinare interi gruppi (Ala P1, Ala P2, Centro, Barra evento, Caster) direttamente sul canvas 16:9 — funziona allo stesso modo sia sui preset integrati sia sulle Scorebar personalizzate! Fai doppio clic su un gruppo per ripristinarlo a (0, 0)."
          },
          {
            "name": "⇄ Specchia",
            "desc": "Specchia in modo simmetrico gli spostamenti orizzontali e le larghezze di P1 e P2 così entrambi i lati restano perfettamente bilanciati."
          },
          {
            "name": "↺ (Ripristina posizioni)",
            "desc": "Riporta offset e larghezze trascinate personalizzate al layout di fabbrica del design attivo."
          },
          {
            "name": "📐 Guide e 🔍 HUD",
            "desc": "Guide traccia righelli di allineamento per le aree di sicurezza broadcast; HUD ingrandisce/ritaglia il monitor direttamente sulla Scorebar superiore."
          },
          {
            "name": "📌 Fissa e ⬇ PNG",
            "desc": "Fissa mantiene l’anteprima sempre visibile mentre scorri i controlli; ⬇ PNG esporta un’istantanea PNG trasparente a 1920×1080."
          }
        ],
        "modifies": "Le modifiche sull’anteprima Scorebar (punteggi, nomi, Studio Stile, offset di trascinamento) si sincronizzano subito su /api/state e sulla tua fonte Scorebar live in OBS. Sfondo di simulazione, Guide, zoom HUD e Fissa sono solo aiuti locali del pannello.",
        "when": "Usala prima di andare live per calibrare la Scorebar sullo screenshot esatto del tuo gioco, e usa «👁 Overlay ON/OFF» nella barra in alto se vuoi nascondere l’overlay su OBS mentre riposizioni gli elementi."
      },
      {
        "id": "sb-style-colors",
        "icon": "🎨",
        "shortTitle": "Stile: Colori e superfici",
        "title": "Studio Stile — Colori e superfici",
        "badge": "STUDIO STILE",
        "what": "Il motore di superfici e palette visive di Scorebar: controlla materiale della superficie, angolo del gradiente, sfocatura/opacità del vetro e colori singoli per Superficie piastra, P1, P2, Centro, Testo e Sponsor.",
        "purpose": "Ridà una nuova veste grafica a uno qualsiasi dei 92 design integrati — o alle tue Scorebar personalizzate — per adattarli al branding del tuo torneo (blu reale e oro, magenta cyber, vetro satinato chiaro, ecc.) senza modificare CSS.",
        "steps": [
          "Spunta «Attiva colori e superfici personalizzati» affinché la tua palette personalizzata sovrascriva i valori predefiniti del design attivo.",
          "Scegli una modalità Superficie: Gradiente, Tinta unita, Vetro satinato, Metallico o Sfondo tema (mantiene lo sfondo originale permettendoti di ricolorare gli accenti).",
          "Clicca su una Palette gradiente rapida in 1 clic oppure personalizza Colore A / Colore B, Angolo (0°–360°), Sfocatura vetro, Opacità bordo e Opacità superficie.",
          "Rifinisci le coppie di accenti P1 e P2, i colori della Piastra centrale, il Testo nome e il colore del Tag sponsor."
        ],
        "modifies": "Aggiorna le variabili di colore, gradiente, vetro e opacità in state.style su ali, piastra centrale e livelli testo dell’intera Scorebar.",
        "tips": [
          "Usa «⇄ Inverti» su Superficie piastra o «⇄ Scambia colori P1/P2» per invertire rapidamente le palette.",
          "Deselezionando «Attiva colori e superfici personalizzati» ripristini in modo pulito la palette originale del design senza cancellare i colori che avevi salvato.",
          "Usi una Scorebar personalizzata? La barra «🎨 Colori live dei singoli pezzi personalizzati» ti permette di colorare ogni pezzo in modo indipendente (anche sopra una palette Gradiente/Tinta unita!), azzerare i singoli pezzi con ✕ o cliccare «💾 Salva su Personalizzato» per fissare definitivamente il tuo look live!"
        ]
      },
      {
        "id": "sb-style-fonts",
        "icon": "🔤",
        "shortTitle": "Stile: Font",
        "title": "Studio Stile — Font e font personalizzati del PC",
        "badge": "STUDIO STILE",
        "what": "Controlla Font nomi/round, Font cifre punteggio, Scala font, Spaziatura lettere, Maiuscolo, Corsivo, Inclinazione punteggio, Ombra testo e ti permette di caricare o scegliere font locali del PC.",
        "purpose": "Garantisce che anche i tag lunghi restino leggibili sugli stream a 720p/1080p e consente ai tornei di usare il proprio carattere ufficiale .TTF/.OTF/.WOFF2 su Scorebar, VS Splash, Bracket e Risultati.",
        "steps": [
          "Scegli font separati per Nomi e Punteggi, quindi regola Scala font e Spaziatura lettere.",
          "Attiva o disattiva Maiuscolo, Corsivo, Inclinazione punteggio e intensità dell’Ombra testo.",
          "Per aggiungere il tuo font: clicca «⬆ Carica font» (.ttf/.otf/.woff2) per installarlo in data/fonts/ (funziona automaticamente su OBS + dispositivi LAN), oppure usa «💻 Font locale PC» per i font già installati su Windows."
        ],
        "modifies": "Font nomi, Scala, Spaziatura, Maiuscolo e Corsivo modificano Nomi giocatori, Sponsor ed etichette Round. Font punteggio e Inclinazione punteggio modificano i blocchi numerici del punteggio. I font PC caricati diventano disponibili globalmente in tutti e 4 gli studi visivi."
      },
      {
        "id": "sb-style-shape",
        "icon": "📐",
        "shortTitle": "Stile: Forma e HUD",
        "title": "Studio Stile — Forma, geometria HUD, Piastra centrale, Bandiere e Match Point",
        "badge": "STUDIO STILE",
        "what": "Studio strutturale di precisione che controlla layout complessivo della Scorebar, forma delle ali, inclinazione della lama esterna, posizione del blocco punteggio, dimensioni/stile della piastra centrale del round, 6 stili di integrazione bandiere, badge Match Point e controlli layout dedicati a Smash.",
        "purpose": "Adatta qualsiasi Scorebar a overlay personalizzati, webcam dei giocatori o diversi HUD di gioco con precisione al singolo pixel.",
        "controls": [
          {
            "name": "Geometria HUD globale",
            "desc": "Layout, Forma, Lama esterna, Posizione punteggio, Bordo, Codice ISO, Scala, Offset Y, Larghezza ali, Distanza centrale (avvicina/allontana dal centro), Spessore verticale (altezza reale senza distorsioni di testo/bandiere/cerchi + scala proporzionale e altezza centrale collegata opzionali), Offset verticale ali (Y), Inclinazione e Opacità."
          },
          {
            "name": "Studio Piastra centrale",
            "desc": "Scala dedicata, Dimensione font, Larghezza, Altezza, Spaziatura interna (Padding), Offset X/Y, Stile, Raggio angoli, Bordo, Bagliore, Layout e Colori centro personalizzati."
          },
          {
            "name": "Stili di integrazione bandiere (6 modalità)",
            "desc": "Cambia il modo in cui le bandiere Paese e Regione si integrano nell’ala (es. badge pulito, taglio a tutta altezza, sfondo sfumato) + Adattamento bandiera."
          },
          {
            "name": "Indicatore Match Point",
            "desc": "Scegli Stile badge, Colore ed Etichetta personalizzata (es. MATCH POINT / GAME POINT) mostrata automaticamente quando un giocatore è a 1 punto dalla vittoria."
          },
          {
            "name": "Layout Super Smash (design Smash)",
            "desc": "Posizione bandiera, Modalità logo e Posizione info pensate su misura per le piastre inferiori/superiori di Super Smash Bros. Ultimate."
          }
        ],
        "modifies": "Modifica proprietà CSS geometriche personalizzate e opzioni di layout dentro state.style e state.centerPlate per la Scorebar live."
      },
      {
        "id": "sb-style-flagfade",
        "icon": "🌊",
        "shortTitle": "Sfumatura bandiera e Logo team",
        "title": "Studio Stile — Sfumatura bandiera e alternanza Bandiera ↔ Logo team / sponsor",
        "badge": "STUDIO STILE · BANDIERE",
        "diagram": "flagSponsorCycleDiagram",
        "what": "Combina l’editor live di sfumatura bandiera P1/P2 con il sottomenu comprimibile «🏷️ Bandiera ↔ Logo team / sponsor» (spento per impostazione predefinita), che alterna in modo fluido lo slot bandiera di un giocatore con il suo logo team/sponsor locale ogni volta che lo Sponsor/Tag corrisponde a un logo in data/branding/.",
        "purpose": "Ti permette di modellare una sfumatura nitida della bandiera per il massimo contrasto sui nomi E di mettere automaticamente in mostra i loghi dei team dei giocatori (es. UYU, FaZe, Liquid) in perfetta sincronia tra P1/P2 e overlay — senza mai mostrare spazi vuoti o icone rotte.",
        "steps": [
          "Per Sfumatura bandiera: assicurati che lo Stile integrazione bandiere (in Forma e HUD) usi una modalità Sfumatura bandiera, quindi regola Direzione sfumatura, Curva easing, Tenuta piena, Dissolvenza finale, Zoom e Fusione colore sul monitor live P1/P2.",
          "Per Bandiera ↔ Logo team / sponsor: apri il sottomenu comprimibile «🏷️ Bandiera ↔ Logo team / sponsor» in fondo a Sfumatura bandiera (oppure clicca la scorciatoia «🏷️ Bandiera ↔ Logo team» dentro Controllo Round → Bandiere) e attiva l’interruttore.",
          "Imposta l’intervallo di alternanza (2–30s, predefinito 5s) e lo stile di transizione (✨ Dissolvenza incrociata fluida o ⚡ Istantanea).",
          "Carica un logo team direttamente nel sottomenu digitando il suo tag (es. UYU) e cliccando «⬆ Carica logo team» (salvato in data/branding/team_uyu.png), oppure trascina uyu.png / .webp / .svg / .jpg direttamente in data/branding/. Specifiche consigliate: PNG/WebP/SVG trasparente, da 256×256 a 512×512 px (ritagliato stretto). Limiti applicati: da 48×48 a 1024×1024 px e max 1 MB.",
          "Usa «🎯 Inquadratura e allineamento logo» (Adatta Contain / Riempi a filo, Margine interno, Zoom, Spostamento X/Y, Angolo di livellamento — specchiato automaticamente tra P1/P2) più «👁 Mantieni logo (Anteprima)» per allineare il logo a filo di qualsiasi lama della Scorebar senza disturbare OBS!",
          "Il riconoscimento intelligente dei tag normalizza automaticamente [UYU], UYU |, uyu. e tag multi-sponsor come «Red Bull | UYU» (ignorando token di 1 solo carattere e i loghi torneo in cache event_*). Se nessun logo corrisponde o un’immagine non si carica, resta silenziosamente sulla bandiera normale!"
        ],
        "modifies": "Salva le maschere di sfumatura bandiera e le impostazioni flagSponsor* (alternanza, intervallo, transizione, adattamento, zoom, X/Y, angolo, margine) nel Livello 2 state.style (conservato nel JSON de I miei Preset). Si applica a Scorebar (native, Smash, Overlay personalizzati), badge VS Splash, badge Bracket, piccoli badge bandiera di Risultati (senza mai sostituire i grandi sfondi decorativi a bandiera delle card!) e OBS Live Dock. Le esportazioni PNG statiche 1:1 restano sempre bloccate in modo pulito sulla bandiera."
      },
      {
        "id": "sb-style-fx",
        "icon": "✨",
        "shortTitle": "Stile: FX e Ingresso",
        "title": "Studio Stile — FX, texture superficie, Score Pop e ingresso scena OBS",
        "badge": "STUDIO STILE",
        "what": "Configura la coreografia automatica di ingresso scena OBS (animazione, ritardo, durata), gli FX visivi combinabili (Bagliore, Riflesso metallico, Bordo animato), le Texture di superficie e le animazioni Score Pop al «+1 Punto».",
        "purpose": "Dona alla tua diretta una rifinitura da broadcast — sincronizzando l’ingresso della Scorebar con le transizioni Stinger di OBS e rendendo ogni punto davvero incisivo.",
        "controls": [
          {
            "name": "Zona transizione scena",
            "desc": "Stile animazione d’ingresso, Ritardo ingresso (ms — allinealo al punto di taglio del tuo Stinger OBS!), durata e pulsante «▶ Testa ingresso»."
          },
          {
            "name": "FX visivi (combinabili)",
            "desc": "Intensità Bagliore, riflesso metallico animato (Sheen) ed effetto Bordo animato."
          },
          {
            "name": "Texture superficie",
            "desc": "Sottili sovrapposizioni carbonio/griglia/retino/scanline sopra il materiale della piastra."
          },
          {
            "name": "Animazione Score Pop (+1 Punto)",
            "desc": "Pop elastico + Flash, Capovolgimento 3D, Rullo verticale, Onda d’urto o Istantaneo + cursore Durata e pulsante «▶ Testa»."
          }
        ],
        "warnings": [
          "Non tutti gli 87 design mostrano ogni texture o effetto bordo in modo identico — i design ultra-minimal o a lama trasparente mantengono intenzionalmente i bordi discreti."
        ]
      },
      {
        "id": "sb-presets",
        "icon": "💾",
        "shortTitle": "I miei Preset e Pack",
        "title": "I miei Preset e Pack Broadcast combinati per torneo",
        "what": "Due strumenti collegati per i preset: Scorebar → Studio Stile → 💾 I miei Preset (per singoli preset Scorebar + Esporta/Importa JSON) e la finestra «📦 I miei Preset» nell’intestazione in alto (per preset di un singolo modulo E Pack Broadcast combinati su Scorebar, VS Splash, Bracket e Risultati).",
        "purpose": "Conserva colori personalizzati, font, geometria, FX e posizioni trascinate così puoi cambiare torneo o gioco in 1 clic senza dover ricostruire nulla.",
        "steps": [
          "Per salvare uno stile Scorebar: apri Studio Stile → 💾 I miei Preset (oppure clicca «💾 Salva» nella barra laterale Design), inserisci un nome e clicca «💾 Salva stile attuale».",
          "Per salvare un Pack Torneo completo: clicca «📦 I miei Preset» nell’intestazione in alto, seleziona quali moduli includere (Scorebar, VS, Bracket, Risultati), dai un nome al pack e clicca «💾 Salva Pack».",
          "Per condividere o fare backup: usa «⬇ Esporta JSON» e «⬆ Importa JSON» (disponibili sia in Studio Stile → I miei Preset sia nella finestra dei Pack).",
          "Per caricarli in seguito: clicca qualsiasi card sotto «★ I miei Preset» nella barra laterale o dentro la finestra. Caricare un preset NON sovrascrive mai nomi dei giocatori live, punteggi o risultati del bracket."
        ],
        "warnings": [
          "Selezionare un design ufficiale dalla libreria Design sostituisce le tue modifiche visive non salvate con i valori predefiniti di quel design — salva sempre prima in I miei Preset se vuoi conservare le tue regolazioni personalizzate.",
          "La rinomina diretta dei preset non è ancora implementata: per rinominare un preset, applicalo, salvalo con il nuovo nome ed elimina la vecchia voce."
        ]
      },
      {
        "id": "sb-casters",
        "icon": "🎙",
        "shortTitle": "Caster ed Evento",
        "title": "Studio Caster e Barra Evento (Sottopancia)",
        "what": "Una scheda operativa e di branding dentro Scorebar che genera una Barra Evento adattiva (Titolo torneo, Sottotitolo, Ticker, Logo evento) e un sottopancia Commentatori (fino a 3 caster con Nome, @Handle e Ruolo) all’interno della stessa Fonte browser OBS «/».",
        "purpose": "Mostra branding dell’evento e crediti dei caster in modo pulito, con logica anti-sovrapposizione automatica affinché Barra Evento e Commentatori non si scontrino mai tra loro né con le Scorebar Smash posizionate in basso.",
        "steps": [
          "Attiva o disattiva la visibilità di Barra Evento e/o Commentatori tramite gli interruttori in alto (o le caselle «Barra inferiore» / «Caster» nel Pannello Match).",
          "Compila Titolo evento, Sottotitolo, Ticker e scegli o sincronizza automaticamente il Logo evento tramite «🎨 Scegli logo» (Studio Logo Evento).",
          "Inserisci fino a 3 Commentatori (Nome, @Handle, Ruolo), scegli separatore e icona microfono e clicca «Testa entrambi» per visualizzare in anteprima le transizioni d’ingresso."
        ],
        "modifies": "Aggiorna state.eventBar e state.commentators renderizzati su index.html (Fonte browser Scorebar)."
      },
      {
        "id": "sb-audio-sfx",
        "icon": "🔊",
        "shortTitle": "Audio e SFX",
        "title": "Motore Audio broadcast ed Effetti sonori (SFX) personalizzati (sicuro per OBS)",
        "diagram": "audioRoutingDiagram",
        "what": "Un motore audio da broadcast completo e privo di dipendenze, con 16 SFX da picchiaduro integrati, caricamento di file audio personalizzati (MP3/WAV/OGG/M4A/WEBM fino a 6 MB in data/sfx/), 8 trigger automatici su evento, una Soundboard live, 5 Sound Pack in un clic, personalizzazioni per preset ed SFX distintivi per singolo giocatore.",
        "purpose": "Attiva effetti sonori nitidi su aggiornamento punteggi, Match Point, Vittoria, cambio Round, VS Splash e comparsa Risultati, con rigorosa deduplicazione lato server affinché OBS non riproduca mai doppi echi o suoni fantasma al ricaricamento.",
        "controls": [
          {
            "name": "Audio master e routing",
            "desc": "Attiva SFX, Muto live, Volume master, Muto nelle anteprime del pannello, Cooldown anti-spam (ms) e 3 modalità di routing OBS (Smart per overlay / Fonte singola / Hub dedicato /audio.html)."
          },
          {
            "name": "Soundboard live rapida",
            "desc": "Clicca qualsiasi pad per riprodurlo live su OBS; fai Shift+Clic per ascoltarlo in locale nel browser senza mandarlo in diretta."
          },
          {
            "name": "8 trigger automatici su evento",
            "desc": "Punto segnato, Annulla/Azzera punteggio, Match Point, Inizio match, Vittoria, Cambio round, VS Splash e Comparsa risultati — ciascuno con anteprima locale ▶ e test live su OBS 📡."
          },
          {
            "name": "Libreria SFX personalizzati",
            "desc": "Trascina o carica clip audio personalizzate salvate in modo permanente in data/sfx/."
          },
          {
            "name": "Priorità per preset e per giocatore",
            "desc": "Associa sound pack personalizzati a specifici preset Scorebar o singoli giocatori. Ordine di priorità: Nome giocatore > Slot P1/P2 > Preset attivo > Globale."
          }
        ],
        "warnings": [
          "Policy di autoplay del browser: clicca una volta «🔊 Testa e sblocca audio» se vuoi ascoltare i suoni dentro il Pannello di controllo. In OBS Studio, attiva sempre «Controlla audio tramite OBS» nelle proprietà della Fonte browser affinché il Mixer audio di OBS riceva il segnale.",
          "Se tieni aperti contemporaneamente Scorebar, VS e Risultati e desideri un unico cursore nel mixer per tutte le scene, imposta il Routing su «Hub audio OBS dedicato» e aggiungi http://localhost:8787/audio.html."
        ]
      },
      {
        "id": "sb-players",
        "icon": "👥",
        "shortTitle": "Giocatori e Pannello Match",
        "title": "Pannello Match e Database giocatori salvati",
        "what": "I pannelli di inserimento del match live (P1 Sinistra, Controllo Round centrale, P2 Destra) più la scheda Giocatori salvati (#tab-players) e il Cassetto selezione match sincronizzati.",
        "purpose": "Separa l’inserimento rapido manuale dai dati sincronizzati del torneo così puoi gestire sia tornei locali casual a mano sia match sincronizzati da Start.gg/Challonge in 1 clic.",
        "controls": [
          {
            "name": "Campi Pannello P1 / P2",
            "desc": "Sponsor/Tag, Nome, Selettore rapido giocatore, 💾 Salva nel DB, Bandiera Paese (252) + Regione/Stato (3.148) + 8 bandiere vettoriali offline Pirata e Meme, Bracket [W]/[L], menu pulito «Personaggio» (sincronizzato al Gioco/Pack attivo), Costume/Variante, Seed #, Pronomi, @Handle in linea, caricamento Avatar profilo, punteggio +1/-1, più i campi Partner 2v2 nei design Doubles."
          },
          {
            "name": "🎮 Barra rapida Gioco / Pack e scheda 📦 Pack personaggi",
            "desc": "Subito sotto il pannello P1/P2 trovi la barra Gioco / Pack attivo in 1 clic (visibile sia in modalità Semplice sia in Completo) più la scheda completa «📦 Pack personaggi» (189+ giochi, Pack personalizzati, download offline e assegnazione rapida P1/P2). Cambiare gioco si sincronizza automaticamente su Scorebar, VS Splash, Risultati e Bracket!"
          },
          {
            "name": "Controllo Round centrale e interruttori di visibilità",
            "desc": "Etichetta Round, Formato (FT2/FT3/FT5/BO3/BO5), ⇄ Scambia lati, ↺ Azzera punteggi, selettore Stage Smash, Modalità bandiera + scorciatoia per Bandiera ↔ Logo team, e caselle di visibilità per Formato, Match Point, Personaggi, Stock, Variante, Seed, @Handle, Pronomi, Stage, Striscia meta, Barra evento e Caster."
          },
          {
            "name": "Cassetto match sincronizzati + ⏮ Prec. / ⏭ Succ.",
            "desc": "Selettore visivo a card dei match (Stream / Aperti / Completati / Tutti + Cerca) per caricare set direttamente da Start.gg, Challonge, Parry.gg o Demo senza toccare gli stili visivi. ⏮ Prec. ripristina il set e il punteggio precedenti se sei passato avanti per sbaglio."
          },
          {
            "name": "Scheda Giocatori (DB salvato)",
            "desc": "Elenca tutti i giocatori salvati con 💾 o importati da Tornei (data/players.json, fino a 400). Clicca P1/P2 per compilare a mano. Quando carichi un match da Start.gg, Challonge o Parry.gg, l’abbinamento avviene automaticamente per gamertag (senza distinzione tra maiuscole e minuscole): i dati del torneo hanno priorità se presenti, mentre il DB locale riempie automaticamente i campi vuoti (personaggio, regione o avatar). OBS Live Dock legge players.json in sola lettura e gli SFX per giocatore sono salvati a parte in Audio e SFX."
          }
        ],
        "modifies": "Modifica state.p1, state.p2, state.round, state.format e gli interruttori di visualizzazione. Le modifiche manuali sono sempre consentite anche quando è collegato un set di torneo."
      },
      {
        "id": "sb-team-battle",
        "icon": "🛡️",
        "shortTitle": "Modalità Team Battle",
        "title": "Modalità Team Battle in Scorebar (Punteggio collettivo + individuale)",
        "badge": "NOVITÀ · MODALITÀ CONDIVISA",
        "what": "Una modalità competitiva broadcast dedicata a sfide paese vs paese, regione vs regione, club o crew battle. Mostra un banner del Punteggio collettivo del team accanto alla Scorebar FT individuale attiva utilizzando un unico set di dati condiviso con VS Splash.",
        "purpose": "Mantiene il conteggio generale del match tra team completamente separato dai set del match FT in corso — così non azzeri né perdi mai il punteggio collettivo del team quando cambi giocatore.",
        "steps": [
          "Dentro CONTROLLO ROUND, spunta 🛡️ Tabellone Team Battle per attivare Team Battle LIVE in tempo reale sia sull’anteprima sia su OBS — senza bisogno di alcun pulsante Pubblica! Deselezionandolo nascondi la targhetta in modo pulito in tempo reale conservando tutti i punteggi e la cronologia dei team.",
          "Subito sotto l’interruttore dentro CONTROLLO ROUND, usa i pulsanti diretti +1 / −1 per aggiungere o togliere punti al team in 1 clic, attiva Team Match Point per Team A / Team B in modo indipendente (modalità Auto/Manuale/Off), oppure clicca ⚙️ Modifica targhetta per passare subito allo stile.",
          "Nella scheda inferiore dedicata «🛡️ Tabellone Team Battle», scegli tra 6 layout broadcast (Dock broadcast, Ali a lama, Pillola compatta, Badge divisi, Bug angolo TV, Striscia minimal), 3 modalità di armonia visiva (Abbina a Scorebar attiva / Tema Team Battle / Palette personalizzata), una mappa di riposizionamento a 9 zone (3×3, predefinita su ⬇ In basso al centro), trascinamento diretto con il mouse sull’anteprima 16:9, Font personalizzati del PC, colori ed FX Match Point — tutto aggiornato live su OBS in tempo reale.",
          "Nella barra Team Battle in alto, clicca i grandi pulsanti colorati +1 / −1 subito accanto al punteggio di ciascun team per assegnare o annullare punti team all’istante, scegli chi sta giocando (o clicca ⏭ Succ.) e continua a controllare i punti FT individuali qui sotto nel normale pannello Scorebar P1 / P2 senza duplicazioni."
        ],
        "modifies": "Le modifiche vengono salvate automaticamente in data/team-battle.json e trasmesse LIVE alle Fonti browser OBS di Scorebar e VS Splash in tempo reale."
      },
      {
        "id": "sb-obs-lan",
        "icon": "📡",
        "shortTitle": "OBS e Telecomando LAN",
        "title": "OBS e Telecomando LAN da smartphone / tablet",
        "what": "Dashboard centrale che riunisce tutti e 5 gli URL delle Fonti browser OBS, il configuratore personalizzabile di OBS Live Dock (/dock.html), le Scorciatoie da tastiera e un codice QR offline automatico che punta all’indirizzo IP Wi-Fi/LAN locale del tuo PC (porta 8787).",
        "purpose": "Ti permette di scegliere esattamente cosa mostrare nell’OBS Live Dock (Punteggi, Menu giocatore, @Handle, Bandiere Paese + Regione, Coda torneo, controlli live del Carosello Bracket) e consente a un co-TO di gestire i punteggi da telefono o tablet sul Wi-Fi locale senza toccare il PC della diretta.",
        "steps": [
          "Collega telefono o tablet esattamente allo stesso router Wi-Fi / rete locale del PC di streaming.",
          "Apri Scorebar → 📡 OBS & LAN e scansiona il codice QR (clicca «🔍 Ingrandisci QR» per scansionarlo a distanza).",
          "Se il tuo PC ha più schede di rete (le VPN come Radmin/Hamachi/WSL vengono saltate automaticamente), clicca su un chip IP alternativo sotto il QR se necessario.",
          "Se il browser del telefono va in timeout, clicca «🛡️ Copia fix firewall» ed esegui quella regola Windows PowerShell su una sola riga per aprire la porta TCP 8787 sulla tua rete locale."
        ],
        "warnings": [
          "Il Telecomando LAN funziona rigorosamente sulla tua rete locale (non carica mai i tuoi dati su internet). Le reti Wi-Fi pubbliche delle venue con «AP Isolation / Client Isolation» attivo potrebbero bloccare il traffico tra dispositivi — nelle venue usa un router locale dedicato o un hotspot."
        ]
      }
    ]
  },
  {
    "id": "vs",
    "icon": "⚔️",
    "shortTitle": "VS Splash",
    "badge": "SCHEDA 2 · INTRO MATCH E GRIGLIA 2×2",
    "title": "VS Splash (Schermata VS) — Guida a Intro match 1v1 e Matchups 2×2",
    "summary": "Crea schermate introduttive VS 1v1 ad alto impatto e griglie Top 8 Matchups 2×2 da 4 match su 48 design e 240+ giochi, con inquadratura diretta tramite trascinamento sul canvas, salvataggio indipendente di Studio Stile 1v1/2×2 ed esportazione PNG 1080p.",
    "topics": [
      {
        "id": "vs-concepts",
        "icon": "⚔️",
        "shortTitle": "1v1 vs Matchups 2×2",
        "title": "Concetti generali: 1v1 VS vs Matchups 2×2 (distinzione importante!)",
        "diagram": "vsModesDiagram",
        "what": "VS Splash (Schermata VS) genera grafiche di sfida a schermo intero 1920×1080 su /vs.html in due modalità distinte: ⚔️ 1v1 VS (una vetrina d’impatto per un singolo match tra P1 e P2) e 🧩 Matchups 2×2 (una griglia 2×2 che mostra 4 match simultanei di Top 8 — 8 ritratti giocatore in totale).",
        "purpose": "Usa 1v1 VS subito prima che inizi un match (o durante le pause come «Prossimo match»), e usa Matchups 2×2 per annunciare i match d’apertura di Top 8, Quarti di finale o Finali in diretta e sui social.",
        "controls": [
          {
            "name": "🎮 Live / ⏭ Coda / ✏️ Personalizzato (1v1)",
            "desc": "Live rispecchia il match attivo sulla Scorebar; Coda mostra il match successivo scelto dal cassetto Match VS sincronizzati senza modificare la Scorebar live; Personalizzato ti permette di digitare manualmente qualsiasi sfida estemporanea."
          },
          {
            "name": "⚔️ Cassetto Match VS sincronizzati",
            "desc": "Selettore visivo filtrabile dei match (Stream / Aperti / Completati / Tutti) con «⚔️ Invia a VS» e «🧩 Applica Top 8 (2×2)» in 1 clic."
          }
        ],
        "warnings": [
          "Distinzione trasparente: «Matchups 2×2» in VS Splash è una griglia Top 8 da 4 match (4 card × 2 giocatori = 8 ritratti), NON una singola schermata VS a squadre 2v2. Per i match a squadre 2v2 / Doubles usa Scorebar → filtro «👥 2v2 / Doubles». Una modalità squadre 2v2 dedicata per VS 1v1 non è ancora implementata."
        ]
      },
      {
        "id": "vs-preview",
        "icon": "👁️",
        "shortTitle": "Anteprima e trascinamento",
        "title": "Anteprima VS, clic-per-ispezionare, trascinamento diretto ed Esporta PNG",
        "what": "Un canvas interattivo 16:9 che incorpora vs.html?preview=1 in cui ogni livello visivo (Sfondo, Cornice, Divisore, Emblema VS, Intestazione, Personaggi P1/P2, Piastre, Bandiere, Logo evento e tutti gli 8 ritratti di Matchups 2×2) può essere cliccato o trascinato direttamente.",
        "purpose": "Elimina i tentativi alla cieca con i cursori: trascina direttamente il ritratto di un personaggio finché il volto non è inquadrato alla perfezione, usa la rotellina del mouse per lo zoom in modalità 2×2 oppure clicca il logo evento per sostituirlo.",
        "steps": [
          "Mantieni attivi «🎯 Modifica» e «✋ Trascina» nella barra strumenti di VS.",
          "Clicca su qualsiasi elemento nell’anteprima (oppure usa i chip di accesso rapido sotto il canvas) per aprire la sua scheda esatta in Studio Stile.",
          "Trascina personaggi, piastre, emblema VS o intestazione direttamente nella posizione desiderata.",
          "Clicca «⬇ PNG» per esportare una grafica nitida 1920×1080 per Twitter/X o Discord, oppure «📋 URL» per copiare l’URL OBS bloccato sulla modalità (/vs?mode=1v1 o /vs?mode=matchup-2x2)."
        ],
        "modifies": "Le modifiche aggiornano subito state.vs e si sincronizzano live con /vs.html in OBS. Modificare VS Splash NON altera mai giocatori o punteggi della Scorebar live (a meno che tu non clicchi «▶ Invia a Scorebar live» in modalità Coda)."
      },
      {
        "id": "vs-2x2",
        "icon": "🧩",
        "shortTitle": "Griglia 2×2 e cambio modalità",
        "title": "Griglia Matchups 2×2 e adattamento automatico di stile 1v1 ↔ 2×2",
        "badge": "STUDIO STILE",
        "what": "Un editor dedicato per la griglia Top 8 a 4 card dentro Studio Stile VS, con preset di round (Apertura Top 8, Metà Top 8, Griglia Finali o 4 slot Bracket personalizzati), colori personalizzati di card/banner, randomizzatore del roster di gioco e inquadratura globale + individuale per tutti gli 8 ritratti personaggio.",
        "purpose": "Ti permette di creare griglie Matchups Top 8 pronte per il broadcast in pochi secondi, adattando automaticamente i controlli di Studio Stile tra le modalità 1v1 e 2×2 e preservando le impostazioni visive indipendenti di ciascuna modalità.",
        "steps": [
          "Clicca «🧩 Matchups 2×2» in alto a sinistra in VS Splash. L’anteprima passa alla griglia 2×2 e Studio Stile apre automaticamente «🧩 Griglia 2×2» (attenuando le schede riservate all’1v1 come Divisore e VS, Piastre e Bandiere e Personaggi).",
          "Clicca «✓ Applica Top 8 sincronizzata» (oppure «⚡ Bracket Demo») per popolare i 4 match dal tuo torneo senza perdere l’inquadratura dei ritratti.",
          "Scegli il Preset round (Apertura, Metà Top 8, Finali o 4 slot personalizzati) e personalizza i colori di Card, Bordo, Winners, Losers e VS.",
          "Trascina uno qualsiasi degli 8 ritratti direttamente sull’anteprima (rotellina del mouse per lo zoom, doppio clic per ripristinare) oppure usa i cursori Globali/Individuali.",
          "Quando clicchi di nuovo su «⚔️ 1v1 VS», il tuo design 1v1 precedente, lo sfondo, la cornice e la scheda attiva di Studio Stile vengono ripristinati automaticamente intatti!"
        ],
        "modifies": "Salva layout, colori e posizioni degli 8 ritratti della griglia 2×2 in state.vs.matchup* e memorizza profili visivi separati per modalità in state.vs.modeProfiles, così modificare Sfondo/Cornice/Design in 2×2 non sovrascrive mai lo stile 1v1."
      },
      {
        "id": "vs-style-studio",
        "icon": "✨",
        "shortTitle": "Studio Stile VS (8 schede)",
        "title": "Studio Stile VS — Tutte le categorie visive spiegate",
        "badge": "STUDIO STILE",
        "what": "L’hub centralizzato di personalizzazione visiva per VS Splash, organizzato in 8 schede contestuali: Sfondo, Griglia 2×2, Cornice, Divisore e VS, Piastre e Bandiere, Personaggi, Intestazione e FX, e Pack.",
        "purpose": "Ti offre un controllo millimetrico su ogni livello delle tue grafiche VS — dagli sfondi globali e fasce laterali animate fino all’ordine interno delle piastre giocatore e allo zoom dei personaggi.",
        "controls": [
          {
            "name": "🖼️ Sfondo (Condiviso 1v1 e 2×2)",
            "desc": "Modalità sfondo (Tema / Personalizzato / Trasparente), Divisione personalizzata (diagonale/verticale/chevron — 1v1), palette P1/P2/Sfondo/Accento e Pattern di sfondo animato (stile, velocità, direzione, opacità, scala)."
          },
          {
            "name": "🧩 Griglia 2×2 (Solo 2×2)",
            "desc": "Preset Top 8 da 4 match, 4 slot personalizzati, colori card/colonne, raggio angoli, tinta sfondo, interruttori e inquadratura globale + individuale degli 8 ritratti."
          },
          {
            "name": "✨ Cornice (Condivisa 1v1 e 2×2)",
            "desc": "Stile cornice esterna (denti arcade, angoli cyber, doppio oro, tubo neon, inchiostro manga, ecc.), spessore, rientranza, bagliore, più Fasce bordo stilizzate sui 4 lati (Alto/Basso/Sinistra/Destra con doppio colore P1/P2 e animazione a scorrimento)."
          },
          {
            "name": "⚡ Divisore e VS (Solo 1v1)",
            "desc": "Linea divisoria centrale animata (nastro X, flusso chevron, strisce pericolo, raggio d’energia, fulmine, inclinazione, larghezza, velocità) + Badge/Emblema VS centrale (alato, diamante, esagonale, esplosione fumetto, testo personalizzato, scala, rotazione, bagliore)."
          },
          {
            "name": "🏷️ Piastre e Bandiere (Solo 1v1)",
            "desc": "Superficie/colori/dimensione/inclinazione/allineamento della piastra giocatore, ordine degli elementi interni (posizioni Punteggio, Avatar, Bandiera), Studio Sfondo-Bandiera (fonde la bandiera Paese/Regione dentro le piastre) e modalità di visualizzazione bandiere."
          },
          {
            "name": "🧑 Personaggi (Solo 1v1)",
            "desc": "Card di inquadratura 🌐 Entrambi i personaggi (Globale P1 + P2) (Zoom 50%–260% con 150% predefinito + preset, Orizzontale X specchiato/parallelo, Verticale Y, Rifletti entrambi, Ripristina inquadratura), modalità Foto profilo giocatore, movimento Idle, profondità ombra, caricamento diretto Immagine personalizzata 1v1 e Galleria per P1/P2, più regolazioni individuali P1/P2."
          },
          {
            "name": "🏆 Intestazione e FX (Intestazione 1v1 · FX e Logo condivisi)",
            "desc": "Studio completo Intestazione superiore (forma, allineamento, ordine, badge formato, colori), Animazione e velocità d’ingresso, FX ambientali e Studio Logo Evento (predefinito in basso al centro per non intralciare le piastre dei giocatori)."
          },
          {
            "name": "📦 Pack e Pack personalizzati (240+ giochi + locali)",
            "desc": "Scarica offline i pack ufficiali StreamHelperAssets, carica singoli PNG personalizzati (sostituisci i render ufficiali o aggiungi lottatori extra), importa in blocco intere cartelle di immagini con nomi modificabili e crea Pack personalizzati locali riutilizzabili su VS Splash 1v1, Matchups 2×2, Risultati e Scorebar."
          }
        ],
        "tips": [
          "Le Immagini personalizzate 1v1 caricate in Personaggi (P1 / P2) vengono salvate in data/assets/_vs_custom/ e conservate anche quando cambi design VS — clicca ✕ in qualsiasi momento per tornare al render personaggio del gioco attivo.",
          "I Pack personalizzati funzionano al 100% offline su VS Splash, Matchups 2×2, Risultati e Scorebar senza toccare StreamHelperAssets né richiedere connessione internet."
        ]
      },
      {
        "id": "vs-career-history",
        "icon": "🏅",
        "shortTitle": "Palmarès e Cronologia match",
        "title": "VS Splash 1v1 — Palmarès (Career Results) e Cronologia match del torneo",
        "badge": "START.GG PRO · FACOLTATIVO",
        "what": "Due moduli facoltativi indipendenti dentro VS Splash 1v1 (entrambi spenti per impostazione predefinita affinché lo schermo resti pulito finché non li attivi): 🏅 Palmarès (piazzamenti storici nei tornei con badge Oro/Argento/Bronzo e loghi reali degli eventi) e 📋 Cronologia match del torneo in corso (set recenti W/L, punteggi, avversari e round del bracket).",
        "purpose": "Aggiunge storytelling da broadcast immediato per Top 8 e match in evidenza recuperando i profili verificati Start.gg tramite il Player ID reale (con cache e collegamento manuale di riserva), adattandosi in modo pulito al design VS attivo.",
        "steps": [
          "Apri VS Splash → Studio Stile → «🏅 Palmarès e Cronologia» (disponibile in modalità 1v1).",
          "Attiva o disattiva «🏅 Mostra Palmarès» e/o «📋 Mostra Cronologia match torneo» in modo indipendente.",
          "Clicca «🔄 Sincronizza entrambi i giocatori» per recuperare risultati verificati Start.gg e loghi evento (oppure scegli/collega manualmente il profilo di un giocatore tramite URL Start.gg o Player ID, o aggiungi voci manuali al palmarès).",
          "Personalizza numero di elementi visibili, ordinamento (Migliori piazzamenti vs Più recenti), colori, font, raggio angoli oppure trascina/riposiziona liberamente entrambi i pannelli lungo X e Y (il pulsante Ripristina riporta alla posizione predefinita pulita).",
          "Per una schermata dedicata a tutto schermo, passa VS Splash alla modalità «📜 Cronologia» (o apri /vs.html?mode=history direttamente in OBS): colonne P1/P2 speculari con la Scorebar attiva in alto o intestazione VS minimale, 4 stili visivi e sfondo trasparente (0%)."
        ],
        "tips": [
          "I set incompleti non vengono mai mostrati come risultati W/L conclusi e i loghi degli eventi vengono salvati nella cache locale per zero errori CORS su OBS e nelle esportazioni PNG.",
          "Usa la barra comprimibile «🎞️ Modalità Presentazione / Carosello» sotto l’anteprima VS per ruotare automaticamente /vs.html su OBS tra 1v1 VS, Cronologia (con attesa fine scorrimento), Matchup 2×2 e Team Battle."
        ]
      },
      {
        "id": "vs-team-battle",
        "icon": "🛡️",
        "shortTitle": "Modalità Team Battle",
        "title": "Modalità Team Battle su VS Splash — Guida completa passo dopo passo",
        "badge": "3ª MODALITÀ VS · CONDIVISA",
        "what": "La 3ª modalità nativa di VS Splash (accanto a ⚔️ 1v1 VS e 🧩 Matchups 2×2), che condivide un unico set di dati live Team Battle con Scorebar. Genera grafiche a schermo intero 1920×1080 in due sotto-viste: 📋 Panoramica (formazioni complete, bandiere/loghi e punteggio collettivo) e ⚔️ Match attivo (il match FT 1v1 in corso incorniciato nell’intestazione Team Battle).",
        "purpose": "Ti permette di gestire senza sforzo sfide come Team Spagna vs Team Francia, Andalusia vs Estremadura o battaglie tra Crew/Club senza confondere il Punteggio collettivo del team con il Punteggio individuale del match FT, adattando TUTTI i 48 design VS esistenti oppure 6 stili Team Battle dedicati.",
        "steps": [
          "Clicca «🛡️ Team Battle» nella barra modalità in alto a sinistra di VS Splash. Subito accanto alterna tra «📋 Panoramica» (formazioni complete) e «⚔️ Match attivo» (riflettore sull’1v1 in corso).",
          "Usa «🛡️ Team» per impostare Nomi dei team, Sigle, Tipologia (Nazionale/Regionale/Club/Crew), Bandiere Paese/Regione, Loghi personalizzati, Colori e Roster illimitati o asimmetrici (aggiungendoli a mano o direttamente dal Database giocatori).",
          "Usa «⚔ Punteggio» durante la diretta: clicca i grandi pulsanti colorati +1 / −1 subito accanto al punteggio di ogni team per aggiungere o togliere punti team live in 1 clic (aggiorna sia VS Splash sia Scorebar su OBS in tempo reale)!",
          "Hai commesso un errore? Clicca −1 subito accanto al punteggio del team, oppure apri «📜 Cronologia» per modificare o eliminare in modo pulito qualsiasi singola voce di match.",
          "Clicca QUALSIASI elemento direttamente sull’anteprima VS (Intestazione, Team A, Team B, Punteggio collettivo, Card roster, Centro VS, Sfondo) oppure usa i chip rapidi sotto l’anteprima per selezionarlo e saltare subito al suo editor.",
          "In «🎨 Design e Colori», clicca uno QUALSIASI dei 48 design VS nella barra laterale destra per adattarlo automaticamente a Team Battle, rifinisci ogni colore/forma/bordo/pattern/stile card e guarda OBS aggiornarsi live in tempo reale!"
        ],
        "controls": [
          {
            "name": "⚔ Punteggio (Tabellone Team diretto)",
            "desc": "Grandi pulsanti diretti +1 / −1 subito accanto al punteggio di ciascun team (aggiornano OBS live in 1 clic!), selettore giocatore attivo su 1 riga con pulsante ⏭ Succ., più una riga opzionale compatta per il punteggio FT individuale nella modalità Match attivo."
          },
          {
            "name": "🛡️ Team e Roster",
            "desc": "Titolo e regole competizione (Punteggio obiettivo, FT predefinito, Punti/Vittoria), identità Team A e Team B, selettore bandiere mondiali/regionali, caricamento logo personalizzato, colori primario/secondario, aggiunta/modifica/riordino/sostituzione/eliminazione giocatori + selettore Database giocatori."
          },
          {
            "name": "📜 Cronologia e correzione",
            "desc": "Registro automatico di ogni punto assegnato con ✏️ Correggi (ricalcola il punteggio collettivo senza duplicati) ed Elimina in 2 clic."
          },
          {
            "name": "🎨 Design e Colori (5 sotto-studi)",
            "desc": "🎨 Temi e sincronizzazione 48 design VS · 🏳️ Sfondo bandiera team animato (5 layout, Dissolvenza entrata/uscita/entrambi, bandiere/loghi/immagini personalizzate indipendenti per Team A e B) · 📐 Scala reale card, geometria e trascinamento diretto sull’anteprima · 🔤 Tipografia globale e per singolo elemento con Font personalizzati del PC (caricamento .TTF/.OTF + rilevamento font locali di sistema) · 🔥 FX Match Point e Preset Team Battle isolati."
          },
          {
            "name": "📸 Esporta PNG 1:1 esatto e OBS in tempo reale",
            "desc": "Ogni modifica si sincronizza LIVE su OBS in tempo reale (nessun clic su Pubblica) e cliccando ⬇ Esporta PNG ottieni l’esatta composizione Team Battle 1920×1080."
          }
        ],
        "modifies": "Stato condiviso Team Battle (data/team-battle.json) + overlay live Scorebar e VS Splash in tempo reale.",
        "warnings": [
          "Grandi pulsanti colorati +1 / −1 = Punteggio Team (collettivo). In Scorebar, i normali pulsanti P1 / P2 subito sotto = Punteggio del set FT individuale!",
          "Tutto si sincronizza live in tempo reale tra Scorebar, Controllo Round, VS Splash e OBS senza alcun pulsante Pubblica."
        ]
      }
    ]
  },
  {
    "id": "brackets",
    "icon": "🌿",
    "shortTitle": "Bracket",
    "badge": "SCHEDA 3 · BRACKET, POOLS, CLASSIFICA E ISCRITTI",
    "title": "Bracket — Guida a eliminazione, Pools Round Robin, Classifica e Iscritti",
    "summary": "Comprendi le strutture competitive (eliminazione Top 8/16/32, Pools Round Robin, Classifica e lista Iscritti illimitata), lavora in sicurezza con le modalità 🛡️ Bozza e ⚡ Live su OBS e personalizza la grafica con Style Studio di Bracket.",
    "topics": [
      {
        "id": "bk-concepts",
        "icon": "🧭",
        "shortTitle": "Concetti e Bozza/Live",
        "title": "Concetti chiave: viste, TBD, progressioni e Modalità 🛡️ Bozza vs ⚡ Live",
        "diagram": "bracketsFlowDiagram",
        "what": "Bracket alimenta /brackets (1920×1080) con 4 viste broadcast distinte: 🏆 Bracket (eliminazione Top 8 / 16 / 32), 📊 Pools (panoramica di tutti i gironi + singolo girone dettagliato), 📋 Classifica (graduatoria Top 8–64) e 👥 Iscritti (lista completa e illimitata dei partecipanti al torneo).",
        "purpose": "Distingue i formati reali del torneo invece di forzare tutto in un unico albero e ti permette di decidere se i clic sull’anteprima restano privati (🛡️ Bozza) oppure aggiornano OBS all’istante (⚡ Live).",
        "controls": [
          {
            "name": "Selettore 🛡️ Bozza vs ⚡ Live",
            "desc": "Modalità Bozza (in stile OBS Studio): esplora viste, tagli e Pools (gironi) in locale senza toccare OBS in diretta finché non clicchi «🚀 Invia [Vista] a OBS» (o «↺ Live» per annullare). Modalità Live: ogni clic aggiorna OBS immediatamente."
          },
          {
            "name": "● Auto-Sync 15s in tempo reale",
            "desc": "Clicca la discreta pillola «● Auto 15s / ○ Auto OFF» nella barra di sincronizzazione in alto per aggiornare automaticamente su OBS live sia i punteggi dei match conclusi sia i nuovi iscritti ogni 15s, senza sfarfallii e con protezione multi-torneo."
          },
          {
            "name": "🎮 Sincronizzazione gioco a 4 vie e badge",
            "desc": "Scegli un gioco in Bracket (oppure lascia che Auto-Game Sync del torneo lo rilevi automaticamente) per mantenere sincronizzati il badge nel ticker di Bracket e i pack personaggi di Scorebar, VS Splash e Risultati su tutti e 4 gli overlay."
          },
          {
            "name": "↻ Sincronizza tutte le viste",
            "desc": "Aggiorna tutte e 4 le viste (Bracket + Pools + Classifica + Iscritti) su OBS in un solo colpo dai dati sincronizzati (o dalla Demo) senza cambiare la vista attiva: ideale se usi scene OBS separate con URL ?mode=...."
          },
          {
            "name": "TBD e progressioni",
            "desc": "«TBD» indica che il match precedente non è ancora terminato. I bracket di qualificazione privi di Grand Finals (come Top 16 → Top 8) mostrano badge di progressione esatti (es. → TOP8 TEKKEN) invece di una finta corona da campione."
          }
        ],
        "warnings": [
          "Il taglio visivo del Bracket (Top 8, Top 16 o Top 32) non limita MAI il numero totale di iscritti del torneo: un evento da 256 giocatori mostra tutti i 256 in Lista Iscritti, tutti i gironi in Pools e la Top 32/16/8 nel Bracket."
        ]
      },
      {
        "id": "bk-bracket-view",
        "icon": "🏆",
        "shortTitle": "Bracket (Top 8/16/32)",
        "title": "Bracket a eliminazione (Top 8 / Top 16 / Top 32 · Winners e Losers)",
        "what": "Visualizzazione a doppia o singola eliminazione con Winners sempre in alto, Losers in basso, Grand Finals (con eventuale GF Reset), badge verificati di provenienza dal girone (es. P6·#1) ed esclusione automatica di Bracket Redemption e bracket secondari.",
        "purpose": "Mostra una progressione del torneo chiara negli stream 1920×1080 senza scorrimento, adattandosi automaticamente ai tagli realmente presenti nel torneo (attenuando i tagli non disponibili, come Top 32 in un evento da 12 giocatori).",
        "steps": [
          "Seleziona Top 8, Top 16 o Top 32 nella barra HUD contestuale.",
          "Filtra per Entrambi, ▲ Winners o ▼ Losers quando vuoi dare maggiore risalto a una sola metà del bracket.",
          "Attiva o disattiva «Provenienza Pool» per mostrare o nascondere i chip verificati che collegano i giocatori al loro girone Round Robin o a eliminazione.",
          "Per modifiche manuali o tornei offline, modifica uno qualsiasi degli 11 match della Top 8 nella scheda operativa «🏆 Slot Top 8» (con casella Blocca per proteggere le modifiche manuali durante una nuova sincronizzazione)."
        ],
        "modifies": "Aggiorna state.brackets.bracketCut, bracketSide, showOrigin, bracketTree e state.top8.sourceSlots (pubblicati su OBS solo premendo Invia/Applica in Modalità Bozza, oppure subito in Modalità Live)."
      },
      {
        "id": "bk-pools-tree",
        "icon": "📊",
        "shortTitle": "Pools e Singolo Girone / Albero",
        "title": "Pools (gironi Round Robin e a eliminazione) + Singolo Girone / Albero Pool",
        "what": "Una vista Pools unificata con due sotto-modalità: «📊 Tutti i Pools» (griglia multi-girone impaginata che rispetta dimensioni reali miste da 4, 5, 6 o 8+ giocatori) e «🔍 Singolo Pool» (si adatta automaticamente al formato reale: Classifica Round Robin + calendario match OPPURE Albero Pool a eliminazione).",
        "purpose": "I Pools (gironi) Round Robin non vengono MAI rappresentati come finti bracket Winners/Losers: Singolo Pool mostra una tabella classifica al 40% (W-L, ±G, passaggio turno verificato) affiancata a un calendario match turno per turno al 60%. Quando invece un girone è a doppia o singola eliminazione, Singolo Pool mostra il suo vero albero bracket del girone.",
        "steps": [
          "Clicca «📊 Pools» nella barra degli strumenti di Bracket.",
          "In «📊 Tutti i Pools», usa ◀ / ▶ per sfogliare i gironi (regola Pools per pagina in Style Studio → Branding e visualizzazione o nell’editor Pools).",
          "Clicca «🔍 Singolo Pool» e scegli qualsiasi girone dal menu a tendina (oppure clicca direttamente una scheda girone sull’anteprima) per consultare tutti i suoi match Round Robin o il suo Albero Pool a eliminazione.",
          "Le modifiche manuali sono disponibili nelle schede operative «📊 Pools» e «📋 Albero e Classifica» qui sotto."
        ]
      },
      {
        "id": "bk-standings-roster",
        "icon": "👥",
        "shortTitle": "Classifica e Lista Iscritti",
        "title": "Classifica (Top 8–64) e Lista Iscritti / Partecipanti illimitata",
        "what": "Due viste distinte: 📋 Classifica ordina i piazzamenti competitivi fino alla Top 64 con badge automatici PROVVISORIA o UFFICIALE FINALE, mentre 👥 Iscritti mostra TUTTI i partecipanti registrati (16, 64, 128, 256+) senza alcun limite.",
        "purpose": "Classifica segue le posizioni in tempo reale durante e dopo i gironi e le finali; Lista Iscritti ti permette di mostrare l’intero elenco dei partecipanti nel pre-show o durante le pause con scorrimento automatico fluido su GPU.",
        "controls": [
          {
            "name": "Taglio e layout della Classifica",
            "desc": "Scegli Top 8 / 16 / 32 / 64 e passa tra 📄 Pagine broadcast (16 per pagina con ◀/▶) o 📜 Scorrimento fluido."
          },
          {
            "name": "Controlli Lista Iscritti",
            "desc": "Colonne (Auto o 2–6), Ordinamento (Seed, A–Z, Pool, Posizione), Modalità scorrimento (Auto / Scorrimento / Statico), ⏸ Pausa, cursori Velocità e Pausa iniziale/finale, filtri Pool/Stato/Ricerca e URL dedicato /brackets?mode=entrants."
          }
        ]
      },
      {
        "id": "bk-demo-tools",
        "icon": "🧰",
        "shortTitle": "Demo e strumenti barra",
        "title": "Modalità Demo e strumenti extra (Logo, Intro, PNG, URL, Ripristina, Fissa)",
        "what": "Generatore di dati di prova integrato più utility broadcast rapide sul lato destro della barra di anteprima di Bracket.",
        "controls": [
          {
            "name": "⚡ Demo",
            "desc": "Carica dati fittizi di un torneo da 64 giocatori (Bracket, Pools, Classifica, Iscritti) per testare gli stili in sicurezza senza un evento live. È sempre segnalata dal badge DEMO; per tornare al torneo reale, clicca Sincronizza dati + Applica/Invia oppure Pulisci torneo."
          },
          {
            "name": "🏷️ Logo",
            "desc": "Apre Event Logo Studio per sincronizzare automaticamente il logo del torneo, sceglierne uno dalla galleria salvata, caricare un PNG o regolarne la scala (puoi anche cliccare il logo direttamente sull’anteprima!)."
          },
          {
            "name": "🎬 Intro",
            "desc": "Riproduce la coreografia d’ingresso broadcast sia sull’anteprima sia su OBS live."
          },
          {
            "name": "⬇ PNG",
            "desc": "Renderizza e scarica un PNG 1920×1080 perfetto al pixel della vista attualmente mostrata in anteprima (Esporta PNG)."
          },
          {
            "name": "📋 URL",
            "desc": "Copia l’URL della Fonte browser OBS fissato sulla modalità attiva (es. /brackets?mode=pools-groups)."
          },
          {
            "name": "↺ (Ripristina stile Bracket)",
            "desc": "Ripristina SOLO lo stile visivo e le personalizzazioni colore ai valori predefiniti del design attivo: non elimina mai giocatori, Pools o punteggi."
          },
          {
            "name": "📌 Fissa",
            "desc": "Mantiene il monitor di anteprima 16:9 fissato in alto mentre scorri le impostazioni dell’ispettore."
          }
        ]
      },
      {
        "id": "bk-carousel",
        "icon": "🎬",
        "shortTitle": "Carosello presentazione",
        "title": "Modalità presentazione / Carosello autonomo di Bracket (Playlist)",
        "badge": "INTERVALLO · OBS AUTONOMO",
        "diagram": "bracketsCarouselDiagram",
        "what": "Una playlist di presentazione autonoma in loop che gira direttamente dentro /brackets (anche quando la scheda del Pannello di controllo è chiusa!) e alterna in modo fluido le viste Iscritti, Pools, Classifica e Bracket durante pre-show e intervalli del torneo.",
        "purpose": "Mantiene vive e informative le scene d’intervallo senza clic manuali, saltando automaticamente le viste vuote e attendendo la fine dello scorrimento GPU degli elenchi lunghi prima di avanzare.",
        "steps": [
          "Nell’area di lavoro Bracket, espandi la barra compatta «🎬 Modalità presentazione / Carosello» sotto l’anteprima (disponibile sia in Modalità Semplice sia in Modalità Completa).",
          "Scegli un preset in 1 clic (Pre-Show, Fase a Gironi o Fase Finale) OPPURE costruisci la tua playlist ordinata con «+ Aggiungi diapositiva», pulsanti ↑/↓ per riordinare, caselle di attivazione e durata per singola diapositiva (4–120s).",
          "Per le diapositive Iscritti e Classifica, lascia spuntato «Attendi fine scorrimento» affinché gli elenchi lunghi completino lo scorrimento in modo pulito (con timeout di sicurezza automatico); se l’elenco entra tutto nello schermo, si applica la durata fissa.",
          "Per le diapositive Pools, scegli la Modalità Pools: Pool corrente, Tutti i Pools (ruota girone per girone con il proprio tempo Sec/Pool) oppure Pools selezionati (attiva i chip dei singoli gironi!).",
          "Attiva la playlist (rispetta Modalità Bozza vs Modalità Live: applicala a OBS quando sei pronto) e usa i pulsanti di trasporto live (Play/Pausa, Prec, Succ oppure ▶ Vai alla diapositiva) direttamente dal Pannello OPPURE dal compatto OBS Live Dock (/dock.html)!"
        ],
        "tips": [
          "L’Auto-Sync in background ogni 15 secondi aggiorna risultati live dei match e nuovi iscritti in modo trasparente SENZA azzerare il timer della diapositiva attiva né interrompere le transizioni.",
          "Se hai una Fonte browser OBS dedicata e fissata su /brackets?mode=entrants o ?mode=pools-groups, questa rispetta ?mode= e ignora il carosello, a meno che tu non aggiunga esplicitamente &carousel=1."
        ]
      },
      {
        "id": "bk-style-studio",
        "icon": "✨",
        "shortTitle": "Style Studio di Bracket",
        "title": "Style Studio di Bracket — Personalizzazione visiva unificata (17 design)",
        "badge": "STYLE STUDIO",
        "what": "Raggruppa tutte le impostazioni visive di Bracket in un’unica scheda «✨ Style Studio» con 4 sotto-categorie mirate (Colori e superficie, Font e layout, Pattern e FX, Branding e visualizzazione), nettamente separata dagli editor operativi dei dati (Slot Top 8, Pools, Albero e Classifica, Lista Iscritti).",
        "purpose": "Ti permette di personalizzare in modo coerente Bracket, Pools, Classifica e Iscritti su tutti i 17 design integrati (CPT, EVO, TWT, EWC, Glass, SF6, Smash, ecc.) con leggibilità broadcast calibrata (100% = precedente 130%, cursore 76%–180%) e Auto-Fit universale per nomi lunghi.",
        "controls": [
          {
            "name": "🎨 Colori e superficie",
            "desc": "Modalità sfondo (Tema / Personalizzato / Trasparente), colori gradiente, attivazione sovrascrittura palette completa (Sfondo scheda, Bordo scheda, Testo principale, Evidenziazione vincitore, Linee connettori, Accento)."
          },
          {
            "name": "🔤 Font e layout",
            "desc": "Font titoli, Font testo, scala dimensione testo calibrata (76%–180% con nitido 100% broadcast predefinito + font personalizzati del PC), stile intestazione, taglio celle match, stile e spessore linee connettori e raggio angoli schede."
          },
          {
            "name": "✨ Pattern e FX",
            "desc": "Pattern sfondo animato (Tema / Simboli / Griglia / Retino / Diagonale / Esagoni / Nessuno), direzione, velocità, opacità, scala e coreografia d’ingresso."
          },
          {
            "name": "🏷️ Branding e visualizzazione",
            "desc": "Titolo, sottotitolo, badge modalità, ticker inferiore, selettore Event Logo Studio, interruttori Mostra/Nascondi (Bandiere, codici ISO, Seed, Sponsor, Logo, Ticker, GF Reset) e Pools per pagina."
          }
        ]
      }
    ]
  },
  {
    "id": "results",
    "icon": "🏅",
    "shortTitle": "Risultati",
    "badge": "SCHEDA 4 · GRAFICHE TOP 8 / TOP 12",
    "title": "Risultati — Guida a grafiche Top 8, Top 4, Podio e Social",
    "summary": "Genera grafiche broadcast per Top 8, Top 12, Top 4, Podio E Vetrina Vincitore 1 giocatore in 4 formati nativi — 16:9 (OBS), 4:5 (Instagram/X), 1:1 (Quadrato) e 9:16 (Stories/TikTok/Shorts) — scegliendo tra 38 design e 13 layout, con inquadratura diretta a trascinamento dei ritratti, Style Studio di Risultati e sincronizzazione classifica Start.gg/Challonge.",
    "topics": [
      {
        "id": "res-designs-layouts",
        "icon": "🖼️",
        "shortTitle": "Design, Vincitore 1P e formati",
        "title": "38 design, 13 layout (incluso Vincitore 1P) e 4 formati flessibili",
        "diagram": "resultsFormatsDiagram",
        "what": "Una libreria di 38 template Risultati basati su 13 motori di layout reali — inclusa la vista dedicata 👑 Vetrina Vincitore / 1 giocatore (con composizioni Hero Split, Poster Centrale e Scheda con Cornice Vettoriale) — più il passaggio istantaneo tra 16:9 (1920×1080), 4:5 (1080×1350), 1:1 (1080×1080) e 9:16 (1080×1920) e la fascia opzionale Top 12 (9° × 4).",
        "purpose": "Produce la schermata celebrativa live su OBS (16:9 su /top8), i poster per i feed social (4:5 e 1:1), le Stories/Shorts verticali (9:16) e le schede individuali per il campione o ogni giocatore della Top 8 a partire esattamente dalla stessa lista giocatori.",
        "tips": [
          "Clicca «👑 Vincitore 1P» nella barra in alto (oppure scegli un qualsiasi design sotto il filtro 👑 Vincitore 1P) per mettere in primo piano il 1° classificato — oppure cambia «Giocatore in primo piano» (1°–8°) per esportare un set completo di schede social individuali della Top 8!",
          "Puoi anche caricare un’immagine personalizzata del vincitore (es. la foto del giocatore con il trofeo) nel pannello Vetrina Vincitore, oppure usare ?aspect=9:16 su una seconda Fonte browser OBS."
        ]
      },
      {
        "id": "res-preview-framing",
        "icon": "🎯",
        "shortTitle": "Anteprima e inquadratura",
        "title": "Anteprima live e inquadratura diretta dei ritratti personaggio",
        "what": "Un monitor di anteprima interattivo (results.html?preview=1) in cui puoi trascinare direttamente qualsiasi ritratto degli 8/12 personaggi, fare zoom con la rotella del mouse, passare subito ai piazzamenti dal 1° all’8° ed esportare PNG ad alta risoluzione.",
        "steps": [
          "Scegli 🖥 16:9 (broadcast OBS) o 📱 4:5 (poster Twitter/Instagram) nella barra in alto a destra.",
          "Trascina qualsiasi ritratto direttamente sull’anteprima per centrare il volto del personaggio (usa la rotella del mouse per lo zoom).",
          "Usa «🎛 Inquadratura globale immagine (tutti gli 8 giocatori insieme)» nella scheda Giocatori per spostare o ingrandire tutti i render contemporaneamente, poi rifinisci le singole schede con 🎯.",
          "Clicca «🎬 Intro» per vedere in anteprima le animazioni a comparsa sfalsata oppure «⬇ PNG» (Esporta PNG) per scaricare la grafica finale."
        ],
        "modifies": "Aggiorna state.results in tempo reale su /top8. Risincronizzare la classifica del torneo non cancella MAI la tua inquadratura manuale dei ritratti (charZoom, charX, charY, charFlip) né le forme delle singole schede!"
      },
      {
        "id": "res-style-studio",
        "icon": "✨",
        "shortTitle": "Style Studio di Risultati",
        "title": "Style Studio di Risultati — Centro visivo unificato",
        "badge": "STYLE STUDIO",
        "what": "Organizza ogni personalizzazione visiva di Risultati dentro «✨ Style Studio» con 4 sotto-categorie chiare (Layout e info, Forme e colori, FX e pattern, Intestazione e pack), ben separate dall’editor dati «🏅 Giocatori (Top 8/12)».",
        "controls": [
          {
            "name": "📐 Layout e info",
            "desc": "Allineamento, posizione verticale, velatura di contrasto (scrim), scala e offset X-Y delle info giocatore; posizione, scala e spaziatura schede del badge posizione (1°–8°); finestra artwork personaggio (Adattamento, Focus Y, Larghezza fascia, Sfumatura bordi + preset in 1 clic Primo piano / Figura intera / Ampio a sinistra)."
          },
          {
            "name": "🎨 Forme e colori",
            "desc": "Sovrascrittura layout (tutti i 12 motori), forma globale scheda e stile/FX/spessore/taglio/colore bordo, font titoli, modalità bandiera e avatar, modalità sfondo (Tema/Personalizzato/Trasparente), colori Accento e Oro Campione, Zoom/Y globale e interruttori visibilità (Corona, Sponsor, Nome personaggio, Handle social, Seed, Iscritti)."
          },
          {
            "name": "✨ FX e pattern",
            "desc": "Animazione d’ingresso sfalsata, velocità, ritardo sfalsamento (ms), FX ambientali, movimento a riposo delle schede e pattern sfondo animato (tipo, direzione, velocità, opacità, scala)."
          },
          {
            "name": "🏷️ Intestazione e pack",
            "desc": "Titolo evento, sottotitolo, conteggio iscritti, data/piè di pagina, selettore Event Logo Studio e selettore gioco e pack render personaggi."
          }
        ]
      },
      {
        "id": "res-players",
        "icon": "🏅",
        "shortTitle": "Giocatori e sync classifica",
        "title": "Gestione giocatori, schede individuali e classifica Start.gg / Challonge",
        "what": "Consente la modifica manuale di Top 8 / Top 9 / Top 12 e l’importazione in 1 clic dalla classifica sincronizzata del Livello 1 (Start.gg / Challonge / Parry.gg) — inclusi i Team multi-personaggio (2v2 / 3v3 come KOF, DBFZ, UMvC3) per ogni scheda e sfondi scheda individuali con Bandiera Paese o Bandiera Meme.",
        "steps": [
          "Per i tornei sincronizzati: clicca «✓ Applica classifica» (barra in alto) o «🔄 Sincronizza ora» — il badge mostra PROVVISORIA durante il torneo live o FINALE una volta concluso.",
          "Attiva «Mostra Top 12 (9° × 4)» se vuoi includere i 4 giocatori a pari merito al 9° posto (con pieno supporto a trascinamento, zoom, sfondo bandiera e riquadri multi-personaggio senza tagli!).",
          "Modifica Sponsor, Nome, Bandiere Paese/Regione/Pirata-Meme, Personaggio e @Handle di qualsiasi giocatore, oppure carica una foto giocatore personalizzata.",
          "Clicca 🎯 su qualsiasi riga giocatore per espandere: (1) slot Team multi-personaggio (aggiungi 2, 3+ combattenti indipendenti, carica PNG personalizzati, riordina, scegli layout Mini-Box o Diviso senza dover unire prima i PNG!), (2) sfondo scheda Bandiera Paese / Meme con opacità indipendente e interruttore on/off, e (3) inquadratura individuale (Zoom, X, Y, Capovolgi) e forma scheda personalizzata!"
        ],
        "tips": [
          "Applicare la classifica in Risultati non sovrascrive MAI gli overlay di Bracket o Scorebar: ogni area di lavoro resta isolata in sicurezza.",
          "Se l’alternanza Bandiera ↔ Logo team è attiva, Risultati la applica in modo pulito al piccolo badge bandiera di ogni scheda preservando SEMPRE il grande sfondo decorativo Bandiera Paese/Meme della scheda!"
        ]
      }
    ]
  },
  {
    "id": "tournaments",
    "icon": "🏆",
    "shortTitle": "Tornei",
    "badge": "SCHEDA 5 · START.GG, CHALLONGE, PARRY.GG E FLUSSO TO",
    "title": "Tornei — Start.gg, Challonge, Parry.gg, Sync dati e flusso live",
    "summary": "Collega Start.gg, Challonge, Parry.gg o la Demo offline in 1 clic, sincronizza automaticamente il gioco rilevato su tutti e 4 gli overlay, segui il flusso TO in 4 passi, comprendi la sicurezza tra dati sincronizzati Livello 1 e OBS Live, gestisci la Coda Stream con ⏮ Prec / ⏭ Succ, monitora il Seeding ed esporta la Cronologia match.",
    "topics": [
      {
        "id": "trn-sync-data",
        "icon": "🔄",
        "shortTitle": "Sync dati (Livello 1 vs OBS)",
        "title": "Architettura Sync dati: perché sincronizzare non sovrascrive MAI OBS in automatico",
        "badge": "CONCETTO CHIAVE",
        "diagram": "layer1VsLayer2",
        "what": "Una pipeline dati unificata a due livelli: cliccare «🔄 Sincronizza dati» (o collegare un torneo) scarica iscritti, Seed, Pools (gironi), alberi dei gironi, bracket Top 8/16/32, classifica, set e coda stream nel Livello 1 (data/tournament-sync.json) senza toccare OBS live (Livello 2: data/state.json).",
        "purpose": "Ti dà la massima tranquillità per aggiornare i dati del torneo durante la diretta, controllare i prossimi set o verificare gli avanzamenti del bracket senza mai sorprendere gli spettatori con un cambio improvviso sull’overlay.",
        "steps": [
          "Passo 1 (Importazione): collega Start.gg, Challonge o Demo — la connessione scarica e sincronizza automaticamente tutti i dati del torneo nel Livello 1.",
          "Passo 2 (Prepara gli overlay OBS): clicca una sola volta «🚀 Carica negli overlay» («Applica a OBS» nella barra in alto) per popolare Titolo, Logo ufficiale, Bracket, Risultati e Prossimo match VS mantenendo il 100% dei tuoi stili visivi.",
          "Passo 3 (Gestisci i match live): carica i set dello stream da Tornei oppure dal cassetto visivo Match sincronizzati dentro Scorebar e VS Splash.",
          "Passo 4 (Cambia o chiudi evento): clicca «🧹 Pulisci torneo» → «Pulisci completamente il torneo (Consigliato)» per azzerare i dati e le cache del vecchio evento senza alcun residuo, conservando tutti i tuoi design visivi."
        ],
        "tips": [
          "La barra di sincronizzazione in alto mostra il provider (START.GG / CHALLONGE / PARRY.GG / DEMO), l’orario dell’ultima sincronizzazione, i conteggi di iscritti/set/Pools/classifica e le strutture rilevate (es. Top 8/16 · 8 Pools).",
          "Auto-Game Sync (#chk-trn-autogame, attivo per impostazione predefinita) rileva automaticamente il gioco del torneo e sincronizza i pack personaggi e i badge gioco su Scorebar, VS Splash, Risultati e Bracket lasciando intatti tutti i design visivi!",
          "Attivando «Auto-Sync (15s)», il Livello 1 resta sempre aggiornato E invia silenziosamente i nuovi risultati dei match e i nuovi iscritti a Bracket su OBS live quando è collegato lo stesso torneo."
        ]
      },
      {
        "id": "trn-startgg",
        "icon": "🟣",
        "shortTitle": "Configurazione Start.gg",
        "title": "Integrazione Start.gg, selezione evento e privacy del token",
        "what": "Integrazione GraphQL diretta con Start.gg con supporto completo agli iscritti impaginati (nessun limite a 64 giocatori), rilevamento multi-fase (Pools Round Robin → Top 16 → Top 8), esclusione Bracket Redemption, Coda Stream, cache del logo ufficiale dell’evento e invio dei punteggi.",
        "steps": [
          "Genera un token API personale gratuito in Start.gg → Developer Settings (non mostrare mai il token in diretta!).",
          "In Tornei → 🟣 Start.gg, incolla l’URL o lo slug del torneo (es. https://www.start.gg/tournament/your-event/event/tekken-8) e incolla il tuo token API.",
          "Per impostazione predefinita, «Salva token sul PC» NON è spuntata (solo in RAM per questa sessione, mai scritto su disco). Spuntala solo sul tuo PC broadcast personale e fidato.",
          "Clicca «🔌 Collega e importa». Se il torneo ha più giochi o eventi, usa il menu a tendina Evento per cambiare: risincronizza automaticamente tutti i set, Pools, bracket, classifica e iscritti.",
          "Se vuoi, attiva «Auto-Sync (15s)» per aggiornare il Livello 1 in background ogni 15 secondi (senza mai sovrascrivere OBS automaticamente!)."
        ],
        "warnings": [
          "Se Start.gg restituisce un errore di autenticazione (401/403), rigenera il token e verifica di avere i permessi di amministratore o referto se vuoi usare «📤 Invia risultato». La lettura dei bracket pubblici funziona con qualsiasi token personale di Start.gg."
        ]
      },
      {
        "id": "trn-challonge",
        "icon": "🟠",
        "shortTitle": "Configurazione Challonge",
        "title": "Integrazione Challonge (fase singola e Pools fase a gironi)",
        "what": "Integrazione REST unificata con Challonge che genera esattamente lo stesso schema Livello 1 di Start.gg: bracket Top 8/16/32, Pools della fase a gironi + Alberi Pool, classifica live provvisoria/finale, lista completa iscritti e invio dei punteggi.",
        "steps": [
          "Passa alla scheda provider «🟠 Challonge».",
          "Incolla l’URL o lo slug del torneo (per eventi di organizzazioni o sottodomini, usa il formato sottodominio-slug oppure incolla l’URL completo) e inserisci la tua chiave API di Challonge.",
          "Clicca «🔌 Collega e importa»: una singola sincronizzazione unificata popola Set, Bracket, Pools (se a due fasi), Classifica e Iscritti.",
          "Usa «🚀 Carica negli overlay» per popolare i tuoi overlay OBS preservando tutti gli stili visivi."
        ]
      },
      {
        "id": "trn-parrygg",
        "icon": "🟢",
        "shortTitle": "Configurazione Parry.gg",
        "title": "Integrazione Parry.gg (gRPC-Web · Unificazione completa Livello 1)",
        "badge": "NOVITÀ · PROVIDER UNIFICATO",
        "what": "Integrazione nativa gRPC-Web con Parry.gg completamente unificata con Start.gg e Challonge: scarica eventi, Seed/iscritti deduplicati, Pools (gironi), bracket Top 8/16/32, classifica, set e loghi/avatar ufficiali CDN (parrygg.b-cdn.net) nel Livello 1.",
        "steps": [
          "Genera una chiave API gratuita dalle impostazioni del tuo account Parry.gg (clicca il link «OTTIENI TOKEN GRATUITO ↗» nella scheda Parry.gg).",
          "Passa alla scheda provider «🟢 Parry.gg», incolla un URL pubblico del torneo (es. https://parry.gg/your-tournament) OPPURE un URL admin contenente /_manage/... e inserisci la tua chiave API.",
          "Clicca «🔌 Collega e importa»: funziona perfettamente anche su tornei di test appena creati o non ancora avviati (CREATED) prima di premere «Start Tournament».",
          "Clicca «🚀 Carica negli overlay» per popolare Scorebar, VS Splash, Bracket (tutte e 4 le viste senza alcun fallback DEMO!) e Risultati mantenendo il 100% dei tuoi stili visivi."
        ],
        "tips": [
          "La tua chiave API di Parry.gg resta al 100% locale (solo in RAM per impostazione predefinita, oppure salvata localmente in data/integrations.json se «Salva token sul PC» è spuntata: non viene mai caricata altrove)."
        ]
      },
      {
        "id": "trn-live-queue",
        "icon": "🎮",
        "shortTitle": "Coda, Prec/Succ e Referto",
        "title": "Coda Stream, barra Match attivo (⏮ Prec / ⏭ Succ / Referto) e Seeding",
        "what": "Gestione dei match in diretta tra la coda di Tornei, la barra globale Match attivo (#active-match-bar) e i cassetti visivi Match sincronizzati in Scorebar e VS Splash.",
        "controls": [
          {
            "name": "⏮ Prec (con cronologia sessione)",
            "desc": "Torna al match precedente su cui hai lavorato (fino a 20 match) E ripristina il punteggio che avevi prima di avanzare: una salvezza se ti sei dimenticato di correggere un punto o inviare il referto di un set!"
          },
          {
            "name": "⏭ Succ in coda",
            "desc": "Passa in modo pulito al prossimo set aperto o in coda stream."
          },
          {
            "name": "📤 Invia risultato",
            "desc": "Invia il risultato attuale della Scorebar a Start.gg / Challonge (con riepilogo di conferma) e risincronizza automaticamente il Livello 1 così i bracket si aggiornano subito."
          },
          {
            "name": "⚔️ VS / 💾 Cronologia / 🔒 Blocca",
            "desc": "Invia il set attivo a VS Splash (Schermata VS), salva il set nella Cronologia match locale oppure blocca il match attivo contro sovrascritture accidentali."
          },
          {
            "name": "🎯 Sotto-scheda Seeding e Fasi",
            "desc": "Alterna tra Seed iniziale evento e Seed di fase, controlla la visibilità dei Seed su Scorebar / VS / Risultati, cerca tra gli iscritti e clicca «Sincronizza Seed live P1/P2»."
          },
          {
            "name": "📜 Sotto-scheda Cronologia match e H2H",
            "desc": "Tiene traccia dei set registrati, calcola gli scontri diretti (Head-to-Head) in tempo reale per la sfida attiva P1 vs P2 ed esporta la cronologia in JSON o CSV."
          }
        ]
      },
      {
        "id": "trn-demo-clear",
        "icon": "🧹",
        "shortTitle": "Demo e Pulizia completa",
        "title": "Modalità Demo offline (13 giochi) e Pulizia atomica del torneo",
        "what": "Un simulatore di tornei 100% offline (64 iscritti, 4 Pools, coda stream, bracket Top 8/16/32 e classifica su 13 giochi) affiancato dallo strumento atomico «🧹 Pulisci torneo».",
        "purpose": "Ti permette di provare l’intero show OBS e Style Studio offline prima del giorno del torneo, per poi eliminare in modo pulito tutti i dati della demo o dell’evento precedente senza lasciare nomi, loghi o bracket in cache.",
        "steps": [
          "Per fare prove offline: seleziona «⚡ Demo (Offline)», scegli uno qualsiasi dei 13 giochi e clicca «🔌 Collega e importa».",
          "Quando passi a un torneo reale (o al termine dell’evento): clicca «🧹 Pulisci torneo» (in Tornei o nella barra globale in alto).",
          "Scegli «🧹 Pulisci completamente il torneo (Consigliato)» per cancellare in modo atomico i vecchi dati del torneo, Pools, bracket, match attivo e loghi automatici su TUTTI gli overlay, preservando il 100% di design, preset, SFX e token API."
        ]
      }
    ]
  },
  {
    "id": "overlay-studio",
    "icon": "🎨",
    "shortTitle": "Overlay Studio",
    "badge": "SCOREBAR PERSONALIZZATE · ZERO CODICE",
    "title": "Overlay Studio — Crea Scorebar personalizzate dai tuoi PNG",
    "summary": "Guida visiva pratica a ogni schermata e sottomenu di Overlay Studio: cosa significano «Ali» e «Piastra centrale», il modo più rapido per iniziare (carica SOLO l’Ala P1 e specchiala in automatico su P2!), ricolorazione live multilivello, foratura per i cerchi round, piastre personalizzate per Barra Evento e Commentatori, sfondi di contrasto e condivisione di .fgcpack.zip.",
    "topics": [
      {
        "id": "os-concepto-alas",
        "icon": "🦅",
        "shortTitle": "Concetto Ali e percorsi",
        "title": "Cosa sono «Ali», «Piastra centrale» e i 3 modi per creare il tuo overlay",
        "badge": "INIZIA QUI · 30 SECONDI",
        "diagram": "overlayStudioAnatomyDiagram",
        "what": "Chiamiamo «Ala P1» la barra del giocatore a sinistra e «Ala P2» quella del giocatore a destra perché si estendono verso l’esterno come due ali a partire dalla «Piastra centrale» (dove si trovano Round e Formato sopra il timer del gioco).",
        "purpose": "Ti mostra esattamente quali pezzi compongono una scorebar per picchiaduro e ti fa scegliere il flusso più semplice per la tua grafica senza confusione.",
        "controls": [
          {
            "name": "◀️ Ala P1 (Barra sinistra)",
            "desc": "La piastra grafica sinistra che ospita Bandiera, Sponsor + Nome e Punteggio di P1. Esportala VUOTA (PNG trasparente, senza testi né bandiere disegnati sopra)."
          },
          {
            "name": "▶️ Ala P2 (Barra destra — Clonata in automatico!)",
            "desc": "NON devi disegnare P2 a parte se entrambi i lati sono simmetrici: carica SOLO l’Ala P1 e lo studio la specchia automaticamente su P2 (permettendoti anche di cambiare il colore di P2 in modo indipendente!)."
          },
          {
            "name": "🏆 Piastra centrale (Opzionale)",
            "desc": "Piccola barra o badge in alto al centro per «WINNERS FINALS · FT3» sopra il timer. Saltala se il tuo design lascia il testo del round pulito senza piastra."
          },
          {
            "name": "🏷️ Barra Evento e 🎙️ Commentatori (Opzionali)",
            "desc": "Piastre broadcast opzionali in basso (sottopancia). Se le carichi, sostituiscono automaticamente la Barra Evento e i Commentatori integrati su OBS."
          }
        ],
        "tips": [
          "Consigliato per il 90% dei design: scegli «🧩 Pezzi modulari (Ali + Centro)» e carica per prima SOLO il PNG della tua Ala P1. Puoi clonarla/specchiarla su P2 in 1 clic, ricolorare P2 e mantenere animazioni d’ingresso OBS indipendenti Sinistra (←) / Destra (→).",
          "Vuoi una grafica asimmetrica (disegno diverso tra P1 e P2)? Deseleziona semplicemente «🪞 Specchia P1» e carica un PNG separato per l’Ala P2.",
          "Vuoi più parti ricolorabili separatamente (come guanti di Kazuya + ombra nome + piastra FT)? Esporta ogni parte come PNG separato e aggiungile con «+ Pezzo laterale (P1+P2)» o «+ Pezzo centrale».",
          "Hai già unito tutto in un unico PNG trasparente 1920×1080? Usa «🖼️ 1 Immagine intera (1920×1080)»: ricorda solo che si animerà come un blocco unico invece che con ali separate."
        ]
      },
      {
        "id": "os-hub-referencias",
        "icon": "🏠",
        "shortTitle": "Hub e riferimenti 1080p",
        "title": "Studio Hub e download riferimenti base 1080p (prima di Photoshop/Canva)",
        "badge": "PASSO 0 · PREPARAZIONE GRAFICA",
        "diagram": "overlayStudioWorkflowDiagram",
        "media": [
          {
            "src": "/assets/tutorials/os-hub-overview.jpg",
            "kind": "img",
            "badge": "STUDIO HUB",
            "caption": "Studio Hub: cambia modulo (Scorebar / Risultati in arrivo), crea nuovi overlay, scarica riferimenti di gioco 1080p o gestisci le scorebar personalizzate salvate."
          },
          {
            "src": "/assets/tutorials/os-refs-download.webp",
            "kind": "gif",
            "badge": "GIF · 7 GIOCHI",
            "caption": "Selettore Riferimenti base (1080p) in 1 clic: scarica lo screenshot reale di gameplay (Anteprima) OPPURE la guida trasparente Zone sicure HUD per uno qualsiasi dei 7 giochi."
          }
        ],
        "what": "La schermata iniziale di Overlay Studio da cui crei nuove scorebar personalizzate, apri, duplichi, esporti o elimini quelle esistenti e scarichi file di riferimento 1920×1080 precisi al pixel per ciascun gioco.",
        "steps": [
          "Prima di disegnare in Photoshop, Canva, Figma, Photopea o GIMP, clicca «🖼️ Riferimenti base (1080p) ▾».",
          "Clicca «🖼️ Anteprima» accanto al tuo gioco (Tekken 8, SF6, 2XKO, Fatal Fury, Smash, Avatar, MK1) per scaricare uno screenshot di gameplay 1920×1080 preciso al pixel: mettilo come livello inferiore in Photoshop per vedere barre salute, ritratti e cerchi round in scala reale.",
          "Se vuoi, clicca anche «📐 Guida» per scaricare il PNG trasparente 1920×1080 delle Zone sicure HUD (ROSSO = HUD di gioco da non coprire, VERDE = zona sicura per le ali, CERCHI CIANO = posizione esatta dei cerchi round).",
          "IMPORTANTE: nascondi o elimina il livello Anteprima/Guida prima di esportare il tuo PNG trasparente!",
          "Tornato in Studio Hub, scrivi un Nome Scorebar, scegli il Gioco di destinazione e clicca «🧩 Pezzi modulari (Ali + Centro)» (oppure trascina il tuo PNG direttamente sulla scheda!)."
        ],
        "controls": [
          {
            "name": "🎛️ Scorebar / 🏆 Risultati (Prossimamente)",
            "desc": "Selettore d’ambito in alto che prepara Overlay Studio ai futuri template personalizzati per Risultati / Top 8 accanto alle Scorebar."
          },
          {
            "name": "✏️ Riprendi «<Overlay>» → / 🏠 Studio Hub",
            "desc": "Torna subito all’ultimo overlay modificato dall’Hub, oppure rientra in Studio Hub in qualsiasi momento dalla barra superiore dell’editor."
          },
          {
            "name": "📂 Le mie Scorebar personalizzate",
            "desc": "Galleria di miniature live che mostra ENTRAMBE le ali in scala reale con Modifica, Usa/Live, Esporta .zip, Duplica in 1 clic ed Elimina a 2 clic."
          }
        ]
      },
      {
        "id": "os-paso1-alas",
        "icon": "🖼️",
        "shortTitle": "Passo 1 · Carica Ali",
        "title": "Passo 1 (Grafica): cosa caricare, come farlo e specchiatura automatica P1 → P2",
        "badge": "PASSO 1 · GRAFICA BASE",
        "media": [
          {
            "src": "/assets/tutorials/os-step1-wings.jpg",
            "kind": "img",
            "badge": "PASSO 1 · ALI",
            "caption": "Barra laterale Grafica del Passo 1: carica l’Ala P1, lascia attivo Specchia P1 (si ribalta in automatico su P2 con colore indipendente) e aggiungi eventualmente la Piastra centrale."
          }
        ],
        "what": "La sezione in cui carichi i tuoi file grafici (PNG, WebP, SVG, GIF o video WebM trasparente) e scegli se P2 specchia automaticamente P1 oppure usa una grafica propria.",
        "steps": [
          "Carica SOLO «◀️ Ala P1 (Barra sinistra)»: trascina il file oppure clicca Carica PNG. Le ali ritagliate di qualsiasi dimensione (es. 520×64 px) funzionano benissimo: non serve estenderle a 1920×1080!",
          "Controlla «▶️ Ala P2 (Barra destra)»: con «🪞 SPECCHIA P1» spuntato (predefinito), P2 compare subito capovolta orizzontalmente. Trascina P1 sul canvas e P2 si muove in modo simmetrico.",
          "Vuoi una grafica diversa su P2 (es. badge o scritta asimmetrica)? Deseleziona «🪞 SPECCHIA P1» e carica il PNG separato di P2.",
          "«🏆 Piastra centrale» opzionale: carica la tua grafica centrale per round/FT e verrà centrata automaticamente in alto nel mezzo.",
          "Grafiche extra opzionali (in fondo al Passo 1): «🧤 Grafica in primo piano» si posiziona SOPRA i nomi dei giocatori (ideale per guanti, scintille o cornici sovrapposte), mentre «🔥 Immagine Match Point personalizzata» appare SOLO quando un giocatore arriva a Match Point."
        ],
        "tips": [
          "Recupero intelligente ala ritagliata: se per sbaglio rilasci una piccola ala ritagliata nello slot «1 PNG intero 1080p», Overlay Studio la riconosce automaticamente e la converte in Ala P1 + Ala P2 specchiata, così non si deforma mai!",
          "Usa l’icona 🔒 Blocca su qualsiasi scheda grafica una volta posizionata, così non trascinerai mai per errore lo sfondo mentre sposti i nomi dei giocatori."
        ]
      },
      {
        "id": "os-paso1-piezas-recolor",
        "icon": "🎨",
        "shortTitle": "Multipezzo e Ricolora live",
        "title": "Pezzi multilivello e ricolorazione live (Guanto, Ombra nome, Barra FT, Borchie...)",
        "badge": "DESIGN PRO · ZERO PHOTOSHOP",
        "diagram": "overlayStudioRecolorDiagram",
        "media": [
          {
            "src": "/assets/tutorials/os-recolor-modes.webp",
            "kind": "gif",
            "badge": "GIF · PALETTE LIVE",
            "caption": "Una singola scorebar personalizzata ricolorata live in Crimson, Obsidian Gold, Reina Purple, Emerald ed EVO Navy tramite Colore 3D e Collegamenti colore."
          }
        ],
        "what": "Ti permette di caricare livelli PNG separati (es. Guanto, Barra ombra nome, Piastra FT centrale, Borchie metalliche) e ricolorare ciascuno in modo indipendente — sia dentro Overlay Studio SIA in diretta durante un torneo da Scorebar → Style Studio.",
        "steps": [
          "In Photoshop/Canva, nascondi tutti gli altri livelli ed esporta ogni parte ricolorabile come PNG trasparente separato (es. glove_p1.png, name_shadow_p1.png, studs_p1.png, ft_bar.png).",
          "Nel Passo 1 → «🧩 Aggiungi pezzo grafico extra (Overlay multipezzo)», clicca «+ 🪞 Pezzo laterale (P1+P2)» per le parti presenti su entrambi i lati (clona in automatico P1 → P2!) oppure «+ 🏆 Pezzo centrale» per gli elementi centrali.",
          "Dai un nome chiaro a ogni pezzo (es. «Guanto», «Ombra nome») e imposta quale pezzo sta davanti usando le frecce ▲ / ▼.",
          "Scegli la modalità di ricolorazione per ogni pezzo: usa «🎨 Colore 3D» per grafiche con sfumature e rilievi (mantiene tutti i volumi 3D e le ombre!), «💧 Riempimento Alpha» per forme piatte e ombre, «🌈 Tonalità» per spostare una striscia d’accento su una barra scura, oppure «Originale» per lasciarlo intatto.",
          "Imposta il suo «Collegamento colore Scorebar»: lega le piastre principali a 🔗 Primario P1/P2, le ombre di sfondo a 🔗 Superficie piastra / Sfondo, le barre FT a 🔗 Centro / FT, le parti indipendenti a 🎛 Colore proprio oppure loghi/borchie metalliche a 🔒 Mantieni grafica originale (Mai tingere)."
        ],
        "tips": [
          "Consiglio per i migliori risultati di ricolorazione: esporta il pezzo base in BIANCO pulito, GRIGIO CHIARO o un colore acceso e saturo — «🎨 Colore 3D» riesce a ricolorare bene persino barre scure/nere con rilievi mantenendo i punti luce!",
          "Una volta attivo in Scorebar, OGNI pezzo grafico visibile compare nella barra di chip «🎨 Colori live pezzi personalizzati»: clicca un pezzo sull’anteprima per evidenziarne il chip in ciano, ricolora QUELL’UNICO pezzo in modo indipendente (anche con una palette Gradiente/Tinta unita di Style Studio attiva!), rimuovi le singole modifiche con ✕, copia P1 → P2 oppure clicca «💾 Salva in Personalizzato» per salvare il nuovo look in modo permanente!"
        ]
      },
      {
        "id": "os-paso1-inferiores",
        "icon": "🏷️",
        "shortTitle": "Passo 1 · Evento e Caster",
        "title": "Passo 1 (Piastre inferiori): sottopancia personalizzati per Barra Evento e Commentatori",
        "badge": "OPZIONALE · SOSTITUZIONE AUTO OBS",
        "media": [
          {
            "src": "/assets/tutorials/os-step1-lowerthirds.jpg",
            "kind": "img",
            "badge": "SOTTOPANCIA",
            "caption": "Carica i PNG personalizzati di Barra Evento e Commentatori nel Passo 1: gli slot live Titolo/Sottotitolo e Caster 1/2 si creano automaticamente nella parte inferiore del canvas 1080p."
          }
        ],
        "what": "Piastre grafiche personalizzate opzionali in fondo al fotogramma 1920×1080 per la Barra Evento del torneo e la postazione Commentatori (Caster), completamente sincronizzate con gli interruttori di Scorebar ed Event Bar Studio.",
        "steps": [
          "Scorri verso il basso nel Passo 1 fino a «🏷️ Piastre Barra Evento e 🎙️ Commentatori».",
          "Trascina o carica il PNG della tua Barra Evento (es. 600×84 px trasparente): Overlay Studio lo posiziona in basso al centro e crea automaticamente al suo interno i livelli di testo live Titolo evento e Sottotitolo.",
          "Trascina o carica il PNG dei tuoi Commentatori (es. 760×84 px trasparente): gli slot Nome + @Handle di Caster 1 e Caster 2 vengono creati automaticamente all’interno.",
          "Attiva «🏷️ Test Evento» e «🎙️ Test Caster» nella barra superiore dello Studio per vedere l’anteprima e regolare la posizione dei testi (nel Passo 2 puoi anche abilitare Ticker Evento, Logo Evento, Caster 3 o Logo Caster!).",
          "Ogni piastra ha la propria barra Colore 3D / Riempimento Alpha / Tonalità per abbinarsi alla tua palette broadcast o reagire live ai colori personalizzati della Barra Evento."
        ],
        "tips": [
          "Sostituzione automatica intelligente: se NON carichi una piastra personalizzata per Barra Evento o Commentatori, la Barra Evento e i Commentatori integrati continuano a funzionare automaticamente in OBS.",
          "Impilamento automatico senza sovrapposizioni: attivando contemporaneamente Barra Evento e Commentatori in OBS, i Commentatori si impilano automaticamente sopra la Barra Evento — e la scala o l’offset globale della Scorebar in alto non spingono MAI fuori schermo le piastre inferiori!"
        ]
      },
      {
        "id": "os-paso2-elementos",
        "icon": "🧩",
        "shortTitle": "Passo 2 · Elementi live",
        "title": "Passo 2 (Elementi): scanner Auto-Fit, dati live e trascinamento specchiato",
        "badge": "PASSO 2 · POSIZIONAMENTO",
        "media": [
          {
            "src": "/assets/tutorials/os-step2-elements.jpg",
            "kind": "img",
            "badge": "PASSO 2 · TRASCINAMENTO SPECCHIATO",
            "caption": "Sposta o ridimensiona qualsiasi riquadro P1 (bordo blu) e P2 (bordo viola tratteggiato specchiato) si allinea simmetricamente in tempo reale!"
          }
        ],
        "what": "Attiva o disattiva gli elementi dati live mostrati sul tuo overlay (Nomi, Punteggi, Round, Bandiere, ISO Paese, @Handle, Seed, Personaggi, [W]/[L], Match Point, Loghi e testi sottopancia) e trascinali direttamente sulla tua grafica.",
        "steps": [
          "Clicca il pulsante viola «✨ Auto-Fit testi nella mia grafica»: lo scanner alpha legge esattamente i pixel opachi delle tue ali PNG e posiziona Bandiere, Nomi giocatori, Punteggi e Round al loro interno in 1 secondo.",
          "Spunta SOLO gli elementi usati dalla tua scorebar (lascia disattivati gli altri per mantenere pulito l’HUD).",
          "Trascina e ridimensiona qualsiasi elemento direttamente sul canvas. Tieni attivo «🪞 Specchia live P1 ⇄ P2» così allineando P1 specchi automaticamente anche P2!",
          "Tieni premuto Alt mentre trascini se vuoi spostare un SOLO lato senza toccare l’altro. Usa i tasti Freccia per micro-spostamenti da 1px (Shift + Frecce = 10px) e Ctrl+Z per annullare.",
          "Clicca la piccola icona tavolozza 🎨 accanto a qualsiasi riga elemento per passare subito ai suoi font e colori nel Passo 3."
        ]
      },
      {
        "id": "os-paso3-estilo",
        "icon": "✨",
        "shortTitle": "Passo 3 · Stile, Clip e Fori",
        "title": "Passo 3 (Stile): font personalizzati, ritaglio bandiera su ala e foratura cerchi round",
        "badge": "PASSO 3 · RIFINITURA E SALVATAGGIO",
        "media": [
          {
            "src": "/assets/tutorials/os-step3-style.jpg",
            "kind": "img",
            "badge": "PASSO 3 · CONTROLLI",
            "caption": "Seleziona qualsiasi elemento sul canvas o tramite i chip in alto per personalizzare Font, Colori, Ritaglio maschera su ala, Forature cerchi round e Intro OBS."
          },
          {
            "src": "/assets/tutorials/os-holepunch-flagclip.webp",
            "kind": "gif",
            "badge": "GIF · FORATURA CERCHI",
            "caption": "Foratore cerchi round in tempo reale: crea fori 100% trasparenti per cerchi Tekken 8, finestre a pillola o rombi direttamente nel tuo PNG senza riaprire Photoshop!"
          }
        ],
        "what": "Editor di stile contestuale: clicca un livello Testo per regolare font, colori e contorni, clicca una Bandiera o un Personaggio per ritagliarli al pixel sulla sagoma dell’Ala o tagliare angoli diagonali, oppure clicca un livello Grafica per forare cerchi round trasparenti!",
        "controls": [
          {
            "name": "🔤 Font e + Carica font (.TTF/.OTF/.WOFF2)",
            "desc": "Scegli qualsiasi font broadcast integrato, font personalizzato del PC oppure integra un font direttamente nel tuo pack overlay. Auto-Fit mantiene leggibili anche i tag lunghissimi."
          },
          {
            "name": "🎭 Ritaglia su grafica ala (Maschera di ritaglio Photoshop)",
            "desc": "Seleziona un livello Bandiera/Avatar e attiva questa opzione: la bandiera si ritaglia al pixel dentro le curve e i bordi del PNG dell’Ala, con margine interno (Inset) opzionale da 1 a 10px."
          },
          {
            "name": "✂️ Preset forma taglio ed Editor 4 angoli sul canvas",
            "desc": "Inclina le bandiere in modo pulito (/ \\ Lama, Trapezio, Chevron, Esagono) OPPURE clicca «✂️ Modifica 4 angoli sul canvas» per trascinare liberamente ogni angolo (specchia in automatico P1 ⇄ P2!)."
          },
          {
            "name": "🕳️ Forature cerchi round (Hole Puncher)",
            "desc": "Seleziona qualsiasi livello Ala/Grafica per praticare fori trasparenti al 100% (Tekken 8 3 ○, Finestra pillola T8, SF6 2 ○, Rombo, Quadrato) con cursori live di X, Y, Raggio e Spaziatura: zero ritocchi in Photoshop!"
          },
          {
            "name": "🎬 Animazione d’ingresso OBS e 💾 Salva overlay",
            "desc": "Scegli come la scorebar entra in OBS (Ali + Discesa centrale, Apertura centrale, Discesa dall’alto, Zoom Pop), testala con ▶ Intro e clicca 💾 Salva overlay per aggiornare la tua scheda live."
          }
        ]
      },
      {
        "id": "os-lienzo-pruebas",
        "icon": "🖥️",
        "shortTitle": "Canvas, Bianco/Nero e Test",
        "title": "Barra del canvas: sfondi di contrasto nero/bianco, guide e stress test",
        "badge": "CONTROLLO QUALITÀ",
        "media": [
          {
            "src": "/assets/tutorials/os-contrast-backdrops.webp",
            "kind": "gif",
            "badge": "GIF · CONTRASTO E GUIDE",
            "caption": "Alterna Tekken 8 → Bianco pieno → Nero pieno → Guide sicure HUD (con cerchi round ciano) → Ritaglio HUD superiore in 1 clic senza alterare il Gioco di destinazione salvato!"
          }
        ],
        "what": "La barra di ispezione live subito sopra il canvas 1920×1080 per verificare allineamenti, bordi alpha, contrasto e casi limite del match prima ancora di andare in onda.",
        "controls": [
          {
            "name": "🖼️ Sfondo (7 giochi + Trasparente + ⬛ Nero + ⬜ Bianco)",
            "desc": "Testa sopra uno qualsiasi dei 7 picchiaduro reali, su Griglia trasparente per controllare l’alpha, oppure su Nero pieno / Bianco pieno per verificare ombre, bagliori e contrasto dei testi. Gli sfondi di utilità non sovrascrivono MAI il Gioco di destinazione dell’overlay."
          },
          {
            "name": "🔍 Ritaglio HUD superiore e 📐 Guide HUD",
            "desc": "Ritaglio HUD superiore fa uno zoom profondo sulla fascia alta della scorebar per un allineamento al pixel; Guide HUD sovrappone i riquadri rossi dell’HUD di gioco e i cerchi ciano dei round."
          },
          {
            "name": "🪞 Specchia ON · 🧲 Calamita · ✏️ Nome lungo · ⚡ +1 FX",
            "desc": "Specchia mantiene simmetrici P1⇄P2; Calamita aggancia magneticamente bordi e centri; Nome lungo mette alla prova Auto-Fit con tag enormi; +1 FX testa live le animazioni di punteggio."
          },
          {
            "name": "🔥 Test MP · 🏷️ Test Evento · 🎙️ Test Caster · ▶ Intro",
            "desc": "Interruttori di anteprima in alto a destra per attivare al volo i badge Match Point, la Barra Evento inferiore, la piastra Commentatori e l’intera animazione d’ingresso OBS."
          }
        ]
      },
      {
        "id": "os-modo-pro",
        "icon": "🛠️",
        "shortTitle": "Modalità Pro, WebM e .jsx",
        "title": "Modalità Pro (Livelli): Z-Index manuale, WebM trasparenti, CSS e .jsx Photoshop",
        "badge": "AVANZATO · OPZIONALE",
        "media": [
          {
            "src": "/assets/tutorials/os-pro-mode.jpg",
            "kind": "img",
            "badge": "MODALITÀ PRO · LIVELLI",
            "caption": "Modalità Pro a 3 colonne: pila completa dei livelli dal primo piano allo sfondo a sinistra, canvas live 1080p al centro e ispettore completo di Livello / Fusione / Condizioni / CSS a destra."
          }
        ],
        "what": "Editor livelli completo a 3 colonne per motion designer e utenti esperti. Non sei MAI obbligato a usarlo per le normali scorebar PNG: puoi passare tra ✨ Modalità Facile e 🛠️ Modalità Pro in qualsiasi momento senza perdere nulla.",
        "controls": [
          {
            "name": "+ 🎬 Video WebM (VP9 Alpha)",
            "desc": "Carica animazioni WebM trasparenti in loop o attivate all’intro (cornici luminose, barre energia, scintille) direttamente nella tua scorebar."
          },
          {
            "name": "+ ▭ Piastra forma / + 🔤 Testo / + 🏳️ Bandiera / + 🎨 Personaggio",
            "desc": "Aggiungi livelli extra illimitati con valori esatti di X/Y/W/H/Z/Inclinazione/Rotazione/Opacità, oltre 30 collegamenti dati live, 28 condizioni di visibilità (es. solo se P1 è in Winners [W]) e Metodi di fusione."
          },
          {
            "name": "🎨 Scheda Overlay e CSS",
            "desc": "Scrivi regole CSS personalizzate con scope dedicato oppure ispeziona i font personalizzati inclusi e le miniature di anteprima."
          },
          {
            "name": "🧩 Export_to_FGC_Scorebars.jsx (Script Photoshop)",
            "desc": "Script in 1 clic per Adobe Photoshop: aggiungi i prefissi p1_, p2_, center_, text_ ai livelli ed esegui File → Script → Sfoglia per esportare automaticamente tutti i pezzi + manifest.json."
          }
        ]
      },
      {
        "id": "os-usar-compartir",
        "icon": "🚀",
        "shortTitle": "Vai Live e .fgcpack.zip",
        "title": "Andare in diretta in Scorebar, compatibilità Style Studio e condivisione .fgcpack.zip",
        "badge": "LIVE SU OBS · CONDIVISIBILE",
        "media": [
          {
            "src": "/assets/tutorials/os-marcadores-live.jpg",
            "kind": "img",
            "badge": "LIVE IN SCOREBAR",
            "caption": "Parità completa con i preset nativi in Scorebar: trascinamento unificato del gruppo Ala P1, colori live indipendenti per pezzo (ali scure + guanti sfumati), chip ciano del pezzo selezionato, ripristino per singolo pezzo ✕ e 💾 Salva in Personalizzato."
          }
        ],
        "what": "Come mandare live su OBS il tuo overlay personalizzato in 2 clic, controllarlo dentro Scorebar esattamente come un preset integrato (trascinamento coeso per gruppo, colori indipendenti per singolo pezzo, ripristino di fabbrica in 1 clic, 💾 Salva in Personalizzato) e condividerlo come file portatile .fgcpack.zip.",
        "controls": [
          {
            "name": "✋ Trascinamento coeso del gruppo (Parità con i preset nativi)",
            "desc": "Trascinare QUALSIASI pezzo di P1 sposta l’INTERA Ala P1 insieme (grafica + guanto + bandiere + nome + punteggio) con specchiatura live su P2 (tieni premuto Alt per 1 solo lato; doppio clic per riportare a 0,0), senza mai alterare il layout salvato in Studio!"
          },
          {
            "name": "🎨 Colori live indipendenti per pezzo + ✕ e ↺ Ripristina modifiche",
            "desc": "Ogni pezzo grafico visibile ha il proprio chip colore live (cliccare un pezzo sull’anteprima evidenzia il suo chip in ciano). Ricolora UN singolo pezzo anche sopra una palette Gradiente/Tinta unita di Style Studio senza contaminare gli altri pezzi; azzera i singoli pezzi con ✕, copia P1 → P2 oppure visualizza la grafica originale non tinta con ↺ Grafica originale."
          },
          {
            "name": "↺ Ripristino di fabbrica sicuro (Riclicca scheda o Ripristina tema)",
            "desc": "Ritocchi e trascinamenti live restano temporanei e sicuri durante lo stream. Ricliccare la tua scheda Personalizzata in Design → Personalizzati (oppure cliccare ↺ Ripristina tema / ↺ Ripristina pos.) ripristina subito layout e colori salvati in Overlay Studio."
          },
          {
            "name": "💾 Salva in Personalizzato (✓ Sovrascrivere Personalizzato?)",
            "desc": "Ti piace la combinazione live che hai ottenuto in Scorebar? Clicca 💾 Salva in Personalizzato due volte (conferma di sicurezza a 2 clic) per fissare definitivamente colori dei pezzi, gradienti Style Studio, posizioni trascinate e font nel tuo overlay personalizzato con ZERO salti visivi e aggiornamento immediato della miniatura laterale!"
          }
        ],
        "steps": [
          "Clicca «💾 Salva overlay» in Overlay Studio così il tuo layout iniziale e l’anteprima live in miniatura vengono salvati in data/custom-overlays/.",
          "Vai in Scorebar → barra laterale Design → clicca il chip filtro «🎨 Personalizzati» → clicca «▶ Usa» sulla scheda del tuo overlay. Fatto! OBS si aggiorna subito sulla tua normale Fonte browser http://localhost:8787/.",
          "Regola tutto liberamente in diretta in Scorebar: trascina intere Ali o il Centro come blocchi coesi, applica palette/gradienti/FX di Style Studio e personalizza singoli pezzi in «🎨 Colori live pezzi personalizzati».",
          "Se vuoi rendere permanenti le modifiche live, clicca «💾 Salva in Personalizzato» → «✓ Sovrascrivere Personalizzato?». Se stavi solo facendo esperimenti, riclicca la tua scheda Personalizzata o «↺ Ripristina tema» per tornare in modo pulito alle impostazioni salvate!",
          "Condividi o fai il backup del tuo pack in qualsiasi momento: clicca «📤 Esporta .zip» per scaricare un file portatile .fgcpack.zip (con tutti i PNG, WebM, font e stili inclusi) che chiunque può installare in 1 clic tramite «📥 Importa .zip»."
        ],
        "tips": [
          "Al sicuro negli aggiornamenti: i tuoi overlay personalizzati vivono dentro data/custom-overlays/ e non vengono MAI eliminati quando aggiorni FGC Open Scorebars.",
          "Ricorda: il posizionamento dei singoli pezzi avviene dentro Overlay Studio; il trascinamento in Scorebar sposta interi gruppi coesi proprio come nei preset nativi."
        ]
      }
    ]
  }
];

  const IT_ENGINE_UI = {
  "modalTitle": "FGC Open Scorebars — Centro Tutorial Interattivo",
  "homeBtn": "🏠 Panoramica e Tutti i Moduli",
  "searchPlaceholder": "🔍 Cerca controlli, OBS, Style Studio, 2×2, Pools, Sincronizza dati...",
  "modulesHeading": "MODULI",
  "tocHeading": "IN QUESTO TUTORIAL",
  "what": "Cos’è?",
  "purpose": "A cosa serve?",
  "steps": "Come usarlo (passo dopo passo)",
  "modifies": "Cosa modifica?",
  "when": "Quando usarlo",
  "controls": "Controlli reali e sottomenu",
  "tips": "Consigli e buone pratiche",
  "warnings": "Avvisi e note importanti",
  "copy": "Copia",
  "copied": "Copiato!",
  "homeHeroTitle": "Padroneggia FGC Open Scorebars senza andare a tentativi",
  "homeHeroDesc": "Ogni modulo qui sotto è documentato direttamente a partire dai controlli reali dell’applicazione — inclusa la Guida completa al torneo dall’inizio alla fine, gli schemi di configurazione della Fonte browser di OBS Studio, le guide a Style Studio ed esempi pratici.",
  "homePlaybookCta": "🎬 Inizia da qui: Guida completa al torneo e alla regia →",
  "openModule": "Apri tutorial →",
  "searchTitle": "Risultati della ricerca",
  "searchEmpty": "Nessun argomento del tutorial corrisponde a questa ricerca. Prova parole chiave come OBS, Style Studio, Dissolvenza incrociata, 2×2, Pools, Round Robin, Sincronizza dati o Preset.",
  "clearSearch": "Cancella ricerca",
  "backHome": "← Tutti i tutorial",
  "startTour": "🎯 Avvia Tour guidato",
  "prevMod": "← Precedente:",
  "nextMod": "Successivo →",
  "closeTip": "Chiudi tutorial (il lavoro nel tuo pannello resta intatto)",
  "checkReady": "Pronto",
  "topicsCount": "argomenti",
  "checklistTitle": "Checklist pre-diretta",
  "clickToEnlarge": "Clicca per ingrandire lo schema",
  "stepCount": "passaggi"
};

  const IT_TOURS = {
  "ui": {
    "stepOfTemplate": "Passaggio {i} di {n}",
    "prev": "← Prec.",
    "next": "Avanti →",
    "finish": "✅ Completa tour",
    "fullGuide": "📖 Guida completa e OBS",
    "close": "Esci dal tour (Esc)",
    "keysHint": "Tasti ← / → · Esc per uscire"
  },
  "tours": {
    "scorebars": {
      "name": "Tour guidato di Scorebars",
      "steps": [
        {
          "idx": 0,
          "title": "Anteprima Live e modifica diretta",
          "body": "Visualizza in anteprima la tua Scorebar trasparente 1920×1080 su mockup di gameplay reali (Tekken 8, SF6, 2XKO, Smash...). Usa 🎯 Modifica per cliccare sugli elementi, ✋ Trascina per riposizionarli, 🪞 Specchia per la simmetria, 📐 Guide per i margini HUD e ⬇ PNG per esportare.",
          "tip": "Il mockup di gameplay dietro la Scorebar è visibile solo nel pannello — non appare MAI in OBS."
        },
        {
          "idx": 1,
          "title": "108 design Scorebar (10 giochi · 1v1 e 2v2)",
          "body": "Esplora 108 design calibrati sull’HUD per 10 picchiaduro (inclusi Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, DBFZ, UMvC3 e GGST) + 🎨 Overlay personalizzati da Overlay Studio. Tutti i design includono l’Auto-Fit automatico per i nomi lunghi e puoi cliccare su 💾 Salva in qualsiasi momento per conservare il tuo stile personalizzato.",
          "tip": "Selezionare un design ufficiale carica le sue impostazioni di fabbrica — salva prima le tue modifiche in ★ I miei Preset!"
        },
        {
          "idx": 2,
          "title": "Cassetto Match sincronizzati e ⏮ Prec. / ⏭ Succ.",
          "body": "Quando un torneo (Start.gg, Challonge, Parry.gg o Demo) è sincronizzato, clicca su questa barra per aprire una lista visiva di schede filtrabili per 📺 Stream, 🔥 Aperti, ✅ Completati o 📋 Tutti. Usa ⏮ Prec. per tornare al match precedente con il punteggio esatto ripristinato!",
          "tip": "Caricare un match del torneo non sovrascrive MAI il design o i colori della tua Scorebar."
        },
        {
          "idx": 3,
          "title": "Plancia Match e barra rapida Gioco / Pack personaggi",
          "body": "I tuoi controlli live per il match: Sponsor/Tag, Nome giocatore, 💾 Salva nel DB, 252 bandiere Paese + 3.148 Regione + 8 Pirata/Meme, [W]/[L], menu a tendina «Personaggio» pulito (sincronizzato dal vivo con la barra rapida Gioco attivo / Pack subito sotto e con la scheda 📦 Pack personaggi!), punteggio +1/-1, ⇄ Inverti lati, Formato e @Handle in linea.",
          "tip": "Scorciatoie da tastiera con il pannello attivo: Alt+1 / Alt+2 (+1 punto), Alt+S (Inverti), Alt+R (Azzera 0-0), Alt+H (Mostra/Nascondi)."
        },
        {
          "idx": 4,
          "title": "Controllo Round → Team Battle (+1/−1 e Team Match Point)",
          "body": "Direttamente dentro Controllo Round puoi mostrare/nascondere la targa Team Battle Scoreboard LIVE in tempo reale, aggiungere/rimuovere punti squadra con 1 clic (+1 / −1) e attivare Team Match Point per Team A / Team B in modo indipendente (modalità Auto, Manuale o Off)!",
          "tip": "La tua normale plancia P1 / Controllo Round / P2 resta accessibile al 100% anche mentre Team Battle è attivo!"
        },
        {
          "idx": 5,
          "title": "Sottomenu dedicato: 🛡️ Team Battle Scoreboard (6 layout e 9 zone)",
          "body": "Personalizza la targa collettiva in modo indipendente: 6 layout broadcast, 3 modalità di armonia visiva (si abbina in automatico alla Scorebar attiva!), una mappa di posizionamento a 9 zone (3×3, predefinita su ⬇ In basso al centro) + trascinamento diretto col mouse sull’anteprima, font personalizzati dal PC, Superficie/Colori ed effetti Match Point.",
          "tip": "Usa ⬇ In basso al centro quando giochi a Tekken 8 o SF6 così le barre vita in alto restano libere al 100% — ogni modifica aggiorna OBS live in tempo reale!"
        },
        {
          "idx": 6,
          "title": "Style Studio → Colori e Superficie",
          "body": "Benvenuto in Scorebars Style Studio! Qui in Colori e Superficie puoi attivare i Colori personalizzati, cambiare materiale (Sfumatura, Tinta unita, Vetro satinato, Metallico, Sfondo tema), applicare palette con 1 clic e regolare in modo indipendente i colori di P1, P2, Centro e Testo.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Style Studio → Font e Font del PC",
          "body": "Scegli font separati per i Nomi e per le cifre del Punteggio, regola Scala, Spaziatura, Maiuscolo, Inclinazione e Ombra — oppure carica il tuo font del torneo .TTF/.OTF/.WOFF2 così da usarlo globalmente in Scorebars, VS Splash, Brackets e Risultati.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "Style Studio → Forma e Geometria HUD",
          "body": "Rifinisci ogni millimetro della Scorebar: Scala globale, Apertura ali, Altezza barra, Inclinazione lama, dimensioni e stile della targa centrale del Round, 6 stili di integrazione bandiera e il badge automatico Match Point.",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "Style Studio → Dissolvenza bandiera e Bandiera ↔ Logo team",
          "body": "Modella il modo in cui le bandiere Paese/Regione sullo sfondo si fondono nelle targhe giocatore con una mini-anteprima live P1/P2 — ed espandi in basso il sottomenu comprimibile «🏷️ Bandiera ↔ Logo team / Sponsor» per alternare i tag giocatore corrispondenti (es. UYU) ai loghi locali in data/branding/!",
          "tip": ""
        },
        {
          "idx": 10,
          "title": "Style Studio → FX, Score Pop e Ingresso OBS",
          "body": "Configura il ritardo automatico di ingresso scena in OBS (ideale per sincronizzarti con le transizioni Stinger di OBS!), effetti sovrapponibili Bagliore/Riflesso/Bordo, Texture superficie e animazioni Score Pop «+1 Punto» con pulsanti ▶ Prova istantanei.",
          "tip": ""
        },
        {
          "idx": 11,
          "title": "Style Studio → I miei Preset e Backup JSON",
          "body": "Salva lo stile visivo completo della tua Scorebar insieme alle posizioni trascinate, oppure Esporta/Importa file JSON da condividere con i co-organizzatori. Per pacchetti combinati che coprono TUTTI e 4 i moduli visivi, usa «📦 I miei Preset» nell’intestazione in alto.",
          "tip": ""
        },
        {
          "idx": 12,
          "title": "Caster e Barra evento (Sottopancia)",
          "body": "Configura la Barra evento (Titolo, Sottotitolo, Ticker, Event Logo Studio) e fino a 3 Caster con @Handle e ruoli — protetti automaticamente per non sovrapporsi tra loro o agli HUD inferiori di Smash.",
          "tip": ""
        },
        {
          "idx": 13,
          "title": "Audio sicuro per OBS e SFX personalizzati",
          "body": "16 SFX picchiaduro integrati, caricamento audio personalizzato (MP3/WAV/OGG), 8 trigger automatici, Soundboard live, pack per singolo Preset, SFX personale per giocatore e 3 modalità di routing OBS (zero doppio eco!).",
          "tip": "Ricorda di spuntare «Controlla l’audio tramite OBS» nelle proprietà della Fonte browser in OBS Studio."
        },
        {
          "idx": 14,
          "title": "URL OBS, Live Dock configurabile (/dock.html) e QR Mobile",
          "body": "Copia tutti e 5 gli URL Fonte browser per OBS (1920×1080), configura quali blocchi mostrare nel compatto OBS Live Dock (/dock.html — Coda, Giocatori salvati, @Handle, Bandiere Paese + Regione e controlli Carosello Brackets), oppure scansiona il codice QR offline da smartphone o tablet sulla tua rete Wi-Fi locale!",
          "tip": "Ti servono schermate passo dopo passo per OBS? Clicca su «📖 Guida completa e OBS» proprio qui sotto!"
        }
      ]
    },
    "vs": {
      "name": "Tour guidato di VS Splash",
      "steps": [
        {
          "idx": 0,
          "title": "Anteprima: VS 1v1, Matchups 2×2 e 🛡️ Team Battle",
          "body": "Passa con fluidità tra ⚔️ VS 1v1 (intro del singolo match), 🧩 Matchups 2×2 (tabellone Top 8 da 4 match) e 🛡️ Team Battle (roster completi dei team + match FT attivo). Clicca su qualsiasi elemento direttamente sul Canvas per selezionarlo e modificarlo, trascina i ritratti o esporta un PNG a 1080p!",
          "tip": "Tutte e 3 le modalità mantengono impostazioni visive indipendenti — e Team Battle mostra l’anteprima in locale senza toccare OBS live finché non clicchi su Pubblica!"
        },
        {
          "idx": 1,
          "title": "54 design VS integrati (adattabili a 1v1, 2×2 e Team Battle!)",
          "body": "Scegli tra 54 design broadcast nelle categorie Arcade, Tekken, Esports, Anime e Minimal. Ogni design si adatta automaticamente non solo a 1v1 e 2×2, ma anche a 🛡️ Team Battle quando lo clicchi in modalità Team Battle!",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Selettore visivo Match VS sincronizzati",
          "body": "Apri questo cassetto per scegliere qualsiasi match sincronizzato del torneo (Stream / Aperti / Completati / Tutti) e inviarlo a VS Splash 1v1 (senza toccare la Scorebar live!), oppure clicca su 🧩 Applica Top 8 (2×2) per riempire il tabellone da 4 match.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "VS Style Studio → Sfondo e Pattern",
          "body": "Tutta la personalizzazione visiva di VS si trova qui in VS Style Studio! Sfondo controlla la Modalità sfondo (Tema / Personalizzato / Trasparente), i colori divisi P1/P2, la geometria di divisione (1v1) e i pattern animati.",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "VS Style Studio → Tabellone 2×2 (4 Match Top 8)",
          "body": "Editor dedicato a Matchups 2×2: scegli i Preset di round (Apertura Top 8, Quarti, Finali o 4 slot personalizzati), genera 8 personaggi casuali, regola i colori di schede e colonne e inquadra tutti gli 8 ritratti globalmente o uno per uno (trascinamento + rotellina sull’anteprima!).",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "VS Style Studio → Cornice e Bande bordo sui 4 lati",
          "body": "Personalizza gli stili di cornice esterna (denti arcade, angoli cyber, doppio oro, tubo neon...) e aggiungi bande bordo stilizzate animate opzionali su Alto, Basso, Sinistra o Destra con doppi colori P1/P2.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "VS Style Studio → Divisore ed Emblema VS (1v1)",
          "body": "Personalizza la linea divisoria centrale animata (nastro a X, flusso chevron, raggio energetico, fulmine, inclinazione, velocità) e il badge centrale VS (alato, diamante, esagonale, esplosione fumetto, testo personalizzato, scala e bagliore).",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "VS Style Studio → Targhe e Bandiere (1v1)",
          "body": "Personalizza le targhe nome dei giocatori (superficie, inclinazione, allineamento, dimensione), riordina gli elementi interni (Punteggio, Avatar, Bandiere) e fondi le bandiere Paese/Regione nello sfondo delle targhe con il Flag-BG Studio.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "VS Style Studio → Personaggi, Inquadratura globale e Palmarès/Cronologia",
          "body": "Usa il riquadro 🌐 Entrambi i personaggi (P1 + P2 Globale) per regolare Zoom (50%–260%), asse orizzontale X specchiato/parallelo, asse verticale Y e Capovolgi per entrambi i lottatori insieme, carica immagini personalizzate 1v1 oppure passa alla scheda 🏅 Palmarès e Cronologia per i risultati di carriera con loghi evento Start.gg e i set V/S live del torneo!",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "VS Style Studio → 240+ Pack gioco, Importazione cartella e Pack personalizzati",
          "body": "Scarica pack offline per oltre 240 giochi ufficiali, carica singoli PNG personalizzati, clicca su 📁 Importa cartella per importare in blocco intere cartelle di personaggi oppure crea Pack personalizzati (Custom Pack) locali riutilizzabili su VS 1v1, 2×2, Risultati e Scorebar!",
          "tip": ""
        },
        {
          "idx": 10,
          "title": "Modalità Team Battle → Panoramica, Match attivo e Clic per selezionare",
          "body": "In modalità 🛡️ Team Battle passa tra 📋 Panoramica (roster completi Team A vs Team B + punteggio collettivo) e ⚔️ Match attivo (match FT 1v1 in corso con il banner del punteggio collettivo in alto). Clicca su QUALSIASI elemento direttamente nell’anteprima (Intestazione, Team A/B, Punteggio, Schede, Sfondo) o usa i chip rapidi sotto per aprire subito il suo editor!",
          "tip": "Le modifiche si vedono in anteprima locale a 60fps — OBS live rimane sicuro al 100% finché non clicchi su 🚀 Pubblica!"
        },
        {
          "idx": 11,
          "title": "Team Battle → 1️⃣ Match (Due punteggi), 2️⃣ Team e 3️⃣ Cronologia",
          "body": "Team Battle gestisce DUE punteggi indipendenti: (1) Punteggio collettivo del team in alto (match vinti da ciascuna squadra) e (2) Punteggio FT individuale sotto (+1/-1 per i giocatori in campo). Quando un FT finisce, clicca su ✅ Registra risultato match per assegnare il punto squadra e azzerare automaticamente il prossimo FT a 0–0! Modifica team, bandiere, loghi e riserve in 2️⃣ Team, correggi errori senza duplicati in 3️⃣ Cronologia e manda in onda con 🚀 Pubblica.",
          "tip": "I dati sono condivisi automaticamente tra Scorebars e VS Splash — non dovrai mai inserire due volte squadre o punteggi!"
        },
        {
          "idx": 12,
          "title": "Team Battle → 4️⃣ Design, 🏳️ Sfondo bandiere, Scala schede e Font PC",
          "body": "Dentro 4️⃣ Design e Colori trovi 5 sub-studio ordinati: 🎨 Temi e sincronizzazione con 48 design VS, 🏳️ Sfondo animato Bandiere Team (doppie bandiere/loghi con Dissolvenza fluida e 5 layout), 📐 Scala reale schede, Geometria e trascinamento diretto sull’anteprima, 🔤 Tipografia globale e per singolo elemento con Font personalizzati del PC (.TTF/.OTF o font locali di Windows) e 🔥 Match Point e Preset! In più, ⬇ Esporta PNG cattura un’immagine Team Battle 1920×1080 fedele 1:1 senza toccare OBS live.",
          "tip": ""
        }
      ]
    },
    "brackets": {
      "name": "Tour guidato di Brackets",
      "steps": [
        {
          "idx": 0,
          "title": "4 viste e modalità OBS 🛡️ Bozza vs ⚡ Live",
          "body": "Passa tra 🏆 Bracket, 📊 Pools, 📋 Classifica e 👥 Iscritti. In modalità 🛡️ Bozza esplori in sicurezza senza interrompere la diretta OBS finché non clicchi su 🚀 Invia a OBS; passa a ⚡ Live se vuoi che ogni clic aggiorni subito OBS!",
          "tip": "Usa ↻ Sincronizza tutte le viste per aggiornare tutte e 4 le viste in OBS in un colpo solo (ideale quando usi scene OBS separate!)."
        },
        {
          "idx": 1,
          "title": "Barra contestuale (Top 8 / 16 / 32 e filtri)",
          "body": "Questa barra si adatta automaticamente alla vista attiva: Top 8/16/32 + Winners/Losers + Pool di origine in Bracket; Tutte le Pools / Singola Pool (Tabella Round Robin + Match OPPURE Albero a eliminazione) in Pools; Taglio/Pagine/Scorrimento in Classifica; Colonne e Auto-Scroll GPU in Iscritti.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "17 design broadcast per Bracket",
          "body": "Scegli tra 17 layout esports distinti (CPT, EVO, TWT, EWC, Glass, SF6, Smash...) con scala predefinita al 100% più nitida (fino al 180%) e Auto-Fit universale — i dati di Bracket, Pools e Classifica restano sempre intatti.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Modalità presentazione / Carosello autonomo",
          "body": "Crea una Playlist in loop per le pause che alterna Iscritti (con Attendi fine scorrimento), Pools (Corrente / Tutte / Selezionate), Classifica e Bracket usando Preset da 1 clic (Pre-Show, Fase a gironi, Fase finali). Gira in autonomia dentro OBS e può essere messo in pausa o saltato live dal Pannello o dall’OBS Live Dock!",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Dati operativi: Slot Match della Top 8",
          "body": "Modifica manualmente uno qualsiasi degli 11 match della Top 8 (giocatori, bandiere, punteggi, stato, vincitore), invia un match direttamente alla Scorebar o a VS 1v1, oppure spunta 🔒 Blocca per proteggere una modifica manuale durante le risincronizzazioni del torneo.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Dati operativi: Pools e Singola Pool / Albero",
          "body": "Controlla o regola manualmente le dimensioni dei gironi (4, 5, 6, 8+ giocatori), i record V-S e gli stati di qualificazione. Le Pools Round Robin mostrano una classifica chiara + calendario dei round; le Pools a eliminazione disegnano un vero albero Bracket della Pool.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Dati operativi: Elenco Iscritti illimitato",
          "body": "Mostra TUTTI gli iscritti del torneo (64, 128, 256+ senza alcun limite!) con colonne configurabili, filtri per Pool/Stato/Ricerca, velocità e pause dell’auto-scroll GPU fluido e l’URL OBS dedicato /brackets?mode=entrants.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Brackets Style Studio → Colori e Superficie",
          "body": "Tutta la personalizzazione visiva di Brackets è riunita in ✨ Style Studio! Qui in Colori e Superficie scegli Tema / Sfumatura personalizzata / Trasparente (per le webcam OBS dietro al Bracket) e sovrascrivi ogni colore della palette.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "Brackets Style Studio → Font e Layout",
          "body": "Scegli font per Intestazioni e Corpo (inclusi font personalizzati del PC!), Scala testo (76%–180%), Stile intestazione, Geometria celle match (Netto, Smussato, Angolato, Vetro, Arrotondato) e stile e spessore delle linee di collegamento.",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "Brackets Style Studio → FX e Branding evento",
          "body": "Usa ✨ Pattern e FX per sfondi animati e coreografie d’ingresso, e qui in 🏷️ Branding e Visualizzazione personalizza Titoli, Ticker, Event Logo Studio e relativa scala, oltre alla visibilità di Bandiere/ISO/Seed/Sponsor.",
          "tip": ""
        }
      ]
    },
    "results": {
      "name": "Tour guidato di Risultati",
      "steps": [
        {
          "idx": 0,
          "title": "Anteprima, Winner 1P, 4 formati (16:9 / 4:5 / 1:1 / 9:16) e Inquadratura",
          "body": "Attiva 👑 Winner 1P per la vetrina del campione singolo, passa tra 16:9 (OBS), 4:5 (Feed), 1:1 (Quadrato) e 9:16 (Stories/Shorts), trascina QUALSIASI ritratto personaggio + rotellina per lo zoom ed esporta PNG nativi ad alta risoluzione!",
          "tip": ""
        },
        {
          "idx": 1,
          "title": "38 design Risultati e Winner 1P in 13 layout",
          "body": "Filtra 38 modelli (👑 Winner 1P, Majors, SF6, Tekken, Anime, Minimal, 📱 Social, ★ I miei Preset) che coprono Winner Showcase, Top 8, Top 4, Podio 3, Scala, Editoriale e Vignette fumetto.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Collegamento live alla Classifica del torneo",
          "body": "Importa la Classifica PROVVISORIA o FINALE Top 8 / Top 12 direttamente da Start.gg o Challonge — senza mai alterare Brackets o Scorebar, e preservando al 100% l’inquadratura dei tuoi ritratti!",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Dati operativi: Giocatori, Team multi-personaggio e Sfondi bandiera",
          "body": "Regola tutti gli 8 render insieme con Inquadratura globale immagine, attiva Mostra Top 12 (9° × 4), modifica nomi/bandiere/personaggi/@handle, oppure clicca su 🎯 in qualsiasi riga per aggiungere Team multi-personaggio (2v2/3v3 come KOF/DBFZ/UMvC3), sfondi scheda con bandiere Paese/Meme e opacità, e inquadratura individuale della scheda!",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Risultati Style Studio → Layout e Info",
          "body": "Benvenuto in Risultati Style Studio! Qui in Layout e Info allinei le informazioni giocatore, aggiungi velature leggibili, posizioni i badge di classifica 1ST–8TH, regoli la spaziatura tra le schede e usi Preset da 1 clic per la finestra artwork personaggio (Primo piano / Figura intera / Ampia a sinistra).",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Risultati Style Studio → Forme e Colori",
          "body": "Sovrascrivi una qualsiasi delle 12 architetture di layout, scegli forme delle schede e bordi animati, personalizza lo Sfondo (Tema / Personalizzato / Trasparente), Accento e Oro campione, e attiva/disattiva Corona, Sponsor, Handle, Seed e Iscritti.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Risultati Style Studio → FX e Pattern",
          "body": "Coreografa animazioni d’ingresso scaglionate (con ritardo in ms tra le schede), bagliori ambientali, movimento idle delle schede e pattern di sfondo animati.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Risultati Style Studio → Intestazione e Pack Render",
          "body": "Imposta Titolo evento, Sottotitolo, numero di Iscritti, Data/Piè di pagina, scegli e ridimensiona il Logo evento con Event Logo Studio e seleziona quale Gioco e Pack Render Personaggi alimenta la grafica.",
          "tip": ""
        }
      ]
    },
    "tournaments": {
      "name": "Tour guidato di Tornei",
      "steps": [
        {
          "idx": 0,
          "title": "Barra di sincronizzazione globale (Livello 1 vs OBS Live)",
          "body": "🔄 Sincronizza dati scarica il tuo torneo nell’archivio interno di Livello 1 SENZA alterare gli overlay OBS live! Quando sei pronto, clicca una volta su 🚀 Applica a OBS, oppure su 🧹 Pulisci quando cambi evento.",
          "tip": ""
        },
        {
          "idx": 1,
          "title": "Connetti Start.gg, Challonge, Parry.gg o Demo",
          "body": "Scegli Start.gg, Challonge, Parry.gg (supporta URL pubblici e _manage + eventi non ancora iniziati) o Demo, incolla l’URL evento e il token API (solo in RAM per default, a meno che tu non spunti Salva token sul PC) e clicca su 🔌 Connetti e importa. Auto-Game Sync rileva automaticamente il gioco su tutti e 4 gli overlay!",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Flusso guidato in 4 fasi per organizzatori",
          "body": "Segui i 4 passaggi numerati dall’inizio alla fine: 1 · Importa torneo → 2 · Prepara overlay OBS (🚀 Carica negli overlay preserva tutti i design!) → 3 · Gestisci i match live → 4 · Cambia / Chiudi evento (🧹 azzeramento atomico pulito con 0% di residui in cache!).",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Coda stream, filtri e caricamento match in 1 clic",
          "body": "Cambia evento se il tuo torneo ospita più giochi, filtra i set per Coda stream / Aperti / Completati / Tutti, cerca qualsiasi giocatore e clicca su ▶ Carica in Scorebar o ⚔️ VS. Usa ⏮ Prec. nella barra del match attivo se devi tornare indietro!",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Gestione Seeding e Fasi",
          "body": "Passa tra Seed iniziale evento e Seed di fase, attiva/disattiva la visibilità del Seed su Scorebar / VS Splash / Risultati, cerca tra tutti gli iscritti e clicca su Sincronizza Seed P1/P2 live in qualsiasi momento.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Cronologia match e Testa a testa live (H2H)",
          "body": "Registra automaticamente i set salvati, mostra il punteggio Testa a testa (H2H) live del matchup P1 vs P2 corrente (inviandolo anche a VS Splash) e ti permette di esportare il registro match dell’evento in JSON o CSV.",
          "tip": ""
        }
      ]
    },
    "overlay-studio": {
      "name": "Tour guidato di Overlay Studio",
      "steps": [
        {
          "idx": 0,
          "title": "Hub di Studio e selettore di ambito",
          "body": "Benvenuto in Overlay Studio! Da questo Hub crei nuove Scorebar personalizzate, cambi modulo (Risultati / Top 8 in arrivo), scarichi i riferimenti base a 1080p per tutti e 7 i giochi e apri o gestisci tutti i tuoi overlay salvati.",
          "tip": "Inizia caricando SOLO il PNG della tua ala P1 — Overlay Studio la clona e la specchia automaticamente per P2!"
        },
        {
          "idx": 1,
          "title": "Riferimenti base 1080p e Guide HUD (7 giochi)",
          "body": "Clicca qui prima di aprire Photoshop o Canva per scaricare lo screenshot di gameplay esatto a 1920×1080 (Anteprima) OPPURE la Guida Safe-Zone HUD trasparente (con i cerchi degli indicatori round) per uno qualsiasi dei 7 giochi supportati.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Passaggio 1 · Grafica (Ali, Parti extra e Targhe inferiori)",
          "body": "Carica il PNG dell’ala P1 (si specchia automaticamente su P2 con Colore 3D / Riempimento Alfa / Tonalità indipendenti), aggiungi parti extra colorabili (+ Parte laterale / centrale) o carica targhe inferiori personalizzate per Barra evento e Caster.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Passaggio 2 · Elementi live e Scanner Auto-Fit",
          "body": "Clicca su ✨ Auto-Fit testi dentro la grafica per allineare automaticamente Bandiere, Nomi, Punteggi e Round dentro i tuoi PNG, attiva solo i dati che servono al tuo overlay e trascina i riquadri con specchiatura live P1 ⇄ P2.",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Passaggio 3 · Font, Ritaglio bandiera e Foratore",
          "body": "Clicca su qualsiasi Livello per regolare Font e Colori, ritaglia le Bandiere al pixel esatto sulla sagoma dell’ala (🎭 Ritaglia sulla grafica dell’ala), fora buchi trasparenti al 100% per gli indicatori round (🕳️ Foratore) e scegli l’animazione d’ingresso in OBS.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Barra strumenti Canvas: Sfondi di contrasto, Guide e Test live",
          "body": "Cambia lo Sfondo tra tutti e 7 i giochi, Griglia trasparente, ⬛ Nero pieno o ⬜ Bianco pieno per verificare il contrasto senza modificare il Gioco di destinazione. Testa 🔍 Ritaglio HUD superiore, 📐 Guide HUD, ✏️ Nome lungo, 🔥 Prova MP, 🏷️ Prova Evento e 🎙️ Prova Caster!",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Modalità Pro, parità live con Scorebars, Salva in Personalizzati e .zip",
          "body": "Passa in qualsiasi momento alla 🛠️ Modalità Pro per video WebM, Z-Index e CSS. Una volta salvata, la tua Scorebar personalizzata funziona 1:1 come un Preset nativo in Scorebars (trascinamento dell’intero Gruppo, colori indipendenti per singolo elemento e 💾 Salva in Personalizzati per fissare in modo permanente le modifiche live) — oppure 📤 Esporta .zip per condividerla!",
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
    const byId = new Map(IT_MODULES.map(m => [m.id, m]));
    for (const mod of mods) {
      const itMod = byId.get(mod.id);
      if (!itMod) continue;
      applyLocalizedField(mod.shortTitle, itMod.shortTitle, 'it');
      applyLocalizedField(mod.badge, itMod.badge, 'it');
      applyLocalizedField(mod.title, itMod.title, 'it');
      applyLocalizedField(mod.summary, itMod.summary, 'it');
      if (Array.isArray(mod.topics) && Array.isArray(itMod.topics)) {
        const topicById = new Map(itMod.topics.map(t => [t.id, t]));
        for (const topic of mod.topics) {
          const itTopic = topicById.get(topic.id);
          if (!itTopic) continue;
          applyLocalizedField(topic, itTopic, 'it');
        }
      }
    }
  }

  window.FGC_TUTORIAL_LOCALES = window.FGC_TUTORIAL_LOCALES || {};
  window.FGC_TUTORIAL_LOCALES.it = { ui: IT_ENGINE_UI };

  window.FGC_TOUR_LOCALES = window.FGC_TOUR_LOCALES || {};
  window.FGC_TOUR_LOCALES.it = IT_TOURS;

  injectIntoModules();
})();
