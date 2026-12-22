// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/* ============================================================================
 * FGC Open Scorebars — French (Français / fr) Interactive Tutorials & Tours
 * Master Source: English (en)
 * Injects .fr fields onto FGC_TUTORIAL_CONTENT.MODULES and registers Tour & UI copy.
 * ============================================================================ */
(function () {
  'use strict';

  const FR_MODULES = [
  {
    "id": "workflow",
    "icon": "🎬",
    "shortTitle": "Flux de diffusion complet",
    "badge": "COMMENCEZ ICI · GUIDE COMPLET",
    "title": "Guide complet du tournoi et de la diffusion (de A à Z)",
    "summary": "Vous ne savez pas comment organiser votre diffusion ? Suivez ce guide intuitif étape par étape, de l’ouverture d’OBS jusqu’à la publication de votre PNG final Top 8 — gestion des points, Match Point, passage au match suivant, rythme des scènes OBS, Team Battle, 2v2 Doubles et toutes les possibilités.",
    "topics": [
      {
        "id": "wf-prep",
        "icon": "🧰",
        "shortTitle": "0. Préparation pré-live",
        "title": "Étape 0 — 15 minutes avant le direct (configuration sans stress)",
        "badge": "AVANT LE DIRECT",
        "diagram": "liveBroadcastTimeline",
        "what": "La check-list unique à effectuer avant de cliquer sur « Commencer le streaming » dans OBS afin que chaque design, portrait de personnage, drapeau, effet sonore et liste de tournoi soit prêt hors ligne.",
        "purpose": "Sépare la préparation créative (choix des designs, logos, polices, packs de personnages) de la régie en direct (cliquer sur +1, changer de scène, enchaîner les matchs).",
        "steps": [
          "Lancez Start_Scorebar.bat (laissez la fenêtre du terminal ouverte) et vérifiez que la pastille en haut à droite affiche « 🟢 Serveur local OK ».",
          "Dans OBS Studio, créez 4 à 5 scènes propres en 1920×1080 : (1) Gameplay avec http://localhost:8787/ au-dessus de votre Capture de jeu, (2) VS Splash (Écran VS) avec /vs.html, (3) Brackets/Pools avec /brackets, (4) Résultats finaux avec /top8 et, en option, (5) Hub Audio /audio.html. Laissez « Désactiver la source lorsqu’elle n’est pas visible » DÉCOCHÉ sur chacune d’elles.",
          "Confort pro en option : ajoutez http://localhost:8787/dock.html (l’OBS Live Dock compact, configurable depuis OBS & LAN) ou /panel.html en tant que Dock navigateur personnalisé dans OBS, OU scannez le QR code dans Scorebars → OBS & LAN depuis un téléphone ou une tablette.",
          "Nouveau sur le panneau ? Utilisez les commutateurs de la barre supérieure pour basculer entre le mode ✨ Simple / Complet, lancer l’assistant 🚀 Démarrage rapide 60 s et choisir la langue dans le menu déroulant (EN / ES / JA / DE / FR / IT / PT).",
          "Choisissez votre jeu et votre identité visuelle : sélectionnez votre design de Scorebar (108 designs répartis sur 10 jeux, dont DBFZ, UMvC3 et GGST), votre design de VS Splash (54 designs), votre design de Brackets (17) et votre design de Résultats (38). Sélectionner un jeu dans Scorebars, VS, Brackets ou Résultats synchronise automatiquement les packs de personnages et les badges de jeu sur les 4 overlays !",
          "Dans Scorebars → 📦 Packs de personnages (ou VS Splash → Packs), cliquez sur Télécharger le pack pour votre jeu actif afin que tous les portraits de personnages se chargent localement hors ligne (instantané et sans erreur CORS).",
          "Enregistrez toute votre identité visuelle en un clic via « ★ Mes Presets » (en-tête supérieur) → Enregistrer le pack de diffusion (ou exportez/importez des fichiers JSON pour partager vos presets avec la communauté).",
          "Si vous utilisez Start.gg, Challonge ou Parry.gg : ouvrez Tournois, connectez votre événement (l’Auto-Sync du jeu le détecte automatiquement !), cliquez sur « 🔄 Synchroniser les données », puis cliquez une fois sur « 🚀 Charger dans les overlays » pour préremplir le titre de l’événement, le logo officiel, les Brackets, le Classement et les Inscrits sans toucher à vos styles visuels."
        ],
        "tips": [
          "Envie de tout répéter hors ligne la veille ? Allez dans Tournois → ⚡ Démo (Hors ligne), choisissez votre jeu, entraînez-vous sur le tournoi complet, puis cliquez sur « 🧹 Effacer le tournoi » lorsque vous avez terminé !",
          "Si vous utilisez une transition Stinger dans OBS, réglez le délai d’entrée correspondant (ms) dans Scorebars → Style Studio → FX & Entrée pour que le Scorebar apparaisse juste après la fin de votre transition."
        ]
      },
      {
        "id": "wf-modes",
        "icon": "🧭",
        "shortTitle": "1. Choisir le mode d’événement",
        "title": "Étape 1 — Les 4 façons de gérer un événement (choisissez la vôtre)",
        "badge": "4 FORMATS",
        "diagram": "broadcastModesMatrix",
        "what": "FGC Open Scorebars s’adapte à 4 types d’événements distincts depuis le même panneau de contrôle — et vous pouvez même les combiner au cours d’un même stream.",
        "controls": [
          {
            "name": "🏆 A. Tournoi officiel (Start.gg / Challonge)",
            "desc": "Idéal pour les brackets de 8 à 512+ joueurs. Liste automatique des Inscrits, Pools (phase de poules en Round Robin et Élimination), arbres de Pools, Brackets Top 32/16/8, file de stream, Match suivant en 1 clic et report direct des résultats."
          },
          {
            "name": "🎮 B. Tournoi local / Hebdomadaire / Freeplay (100 % manuel)",
            "desc": "Aucun jeton API requis. Enregistrez vos habitués une seule fois dans votre Base de joueurs (tag, pays, région, personnage, avatar) et chargez n’importe qui en 2 secondes depuis le menu déroulant Nom ▾. Modifiez les Brackets et le Top 8 manuellement à tout moment."
          },
          {
            "name": "🛡️ C. Team Battle / Crew Battle / Communautés",
            "desc": "Conçu pour les affrontements Pays contre Pays, Région contre Région, Club contre Club ou Crew Battles en 5v5. De grands boutons +1/−1 dédiés au score d’équipe mettent à jour la plaque du Scorebar et le VS Splash en direct, tandis que les commandes J1/J2 habituelles en dessous gèrent le set FT individuel."
          },
          {
            "name": "👥 D. 2v2 Doubles / Duo (SSBU & 2XKO)",
            "desc": "Choisissez n’importe quel design « 2v2 / Doubles » dans la barre latérale de Scorebars : les champs Coéquipier, 2e Champion et Fuse (2XKO) ou les drapeaux Pays/Région du partenaire se débloquent automatiquement."
          }
        ],
        "tips": [
          "Chaque modification dans Scorebars, VS Splash (Écran VS), Team Battle et Résultats passe EN DIRECT dans OBS en temps réel (aucun bouton Publier à cliquer). SEUL l’onglet Brackets dispose d’un Mode Brouillon sécurisé pour vous permettre d’inspecter d’autres pools ou phases sans rien afficher par erreur dans OBS."
        ]
      },
      {
        "id": "wf-live-match",
        "icon": "🎮",
        "shortTitle": "2. Points & match en direct",
        "title": "Étape 2 — Points, Match Point, côtés, [W]/[L] et raccourcis en direct",
        "badge": "OPÉRATION CLÉ",
        "diagram": "matchLoopDiagram",
        "what": "Tout ce que vous manipulez réellement pendant que deux joueurs s’affrontent en stream : ajouter ou corriger des points, déclencher le Match Point automatique, inverser les côtés, configurer les indicateurs [W]/[L] en Grand Finals et masquer le HUD.",
        "steps": [
          "Vérifiez les joueurs et les personnages : assurez-vous que J1 (gauche) et J2 (droite) correspondent bien à l’écran de jeu. Si les joueurs se sont assis du côté opposé sur scène, appuyez sur « ⇄ Inverser les côtés » (Alt+S) — cela échange les noms, sponsors/tags, drapeaux, personnages ET scores en 1 clic (tout en gardant le report Start.gg/Challonge parfaitement exact !).",
          "Sélectionnez le Round et le Format : cliquez sur une puce de round rapide (Pools, Top 16, Top 8, W. Semis, W. Finals, L. Finals, Grand Finals, GF Reset) et choisissez le Format (FT2, FT3, FT5, BO3, BO5…).",
          "Comprenez le Match Point automatique (🔥) : vous n’avez JAMAIS besoin d’activer le Match Point manuellement ! Selon le Format choisi, le badge 🔥 et son effet sonore se déclenchent automatiquement lorsqu’un joueur est à 1 manche de la victoire (FT2 = à 1 pt, FT3 = à 2 pts, FT5 = à 4 pts, FT10 = à 9 pts, BO3 = à 1 pt, BO5 = à 2 pts).",
          "Comptez chaque manche en temps réel : cliquez sur les grands boutons « +1 POINT J1 » / « +1 POINT J2 » (ou appuyez sur Alt+1 / Alt+2). Une erreur ? Cliquez sur « -1 Retirer point » (ou Alt+Shift+1 / Alt+Shift+2). Besoin de recommencer le set ? Cliquez sur « ↺ Réinitialiser 0-0 » (Alt+R).",
          "Grand Finals [W] / [L] et Bracket Reset : attribuez [W] au finaliste Winners et [L] au finaliste Losers. Si le joueur [L] remporte le premier set, passez les deux joueurs en [L], cliquez sur la puce « GF Reset », puis cliquez sur « ↺ Réinitialiser 0-0 » !",
          "Pauses propres et sélection de personnage : appuyez sur Alt+H (ou sur « 👁 Overlay ON/OFF » dans la barre supérieure) pour masquer le Scorebar en fondu pendant les temps de chargement ou les pauses, puis appuyez de nouveau sur Alt+H (ou Alt+E pour rejouer l’animation d’entrée) lorsque le gameplay reprend."
        ],
        "controls": [
          {
            "name": "Alt + 1 / Alt + 2",
            "desc": "+1 point au Joueur 1 / Joueur 2 (mise à jour OBS instantanée + SFX)"
          },
          {
            "name": "Alt + Shift + 1 / 2",
            "desc": "Correction -1 point pour J1 / J2"
          },
          {
            "name": "Alt + S / Alt + R",
            "desc": "Inverser les côtés (J1 ⇄ J2) / Réinitialiser le score à 0–0"
          },
          {
            "name": "Alt + H / Alt + E",
            "desc": "Afficher/masquer le Scorebar en douceur / Rejouer l’entrée OBS"
          }
        ],
        "tips": [
          "Vous pouvez désactiver le Match Point à tout moment via la case « MATCH POINT » dans le Contrôle du Round si vous diffusez des matchs amicaux ou des exhibitions."
        ]
      },
      {
        "id": "wf-next-match",
        "icon": "⏭",
        "shortTitle": "3. Match suivant & report",
        "title": "Étape 3 — Terminer un set et passer au match suivant sans accroc",
        "badge": "TRANSITION EN DIRECT",
        "what": "La séquence exacte étape par étape entre la fin d’un set et le début du suivant — aussi bien pour les tournois Start.gg / Challonge que pour les événements manuels ou hors ligne.",
        "steps": [
          "1. Laissez le score final affiché 3 à 5 secondes à l’écran pendant que les joueurs se serrent la main.",
          "2. (Start.gg / Challonge) Si vous reportez vous-même les scores, cliquez sur « 📤 Reporter le résultat » dans la barre de match actif — confirmez le vainqueur, et la couche 1 se resynchronise automatiquement. Si un autre organisateur reporte au bureau du bracket, cliquez simplement sur « 🔄 Synchroniser les données » (ou laissez l’Auto-Sync 15 s activé).",
          "3. Quittez la scène Gameplay dans OBS — basculez vers votre scène « VS Splash » ou votre scène « Brackets / Pools » pendant que les casters commentent. (Ne changez jamais les noms des joueurs tant que vous êtes encore sur l’écran de victoire du gameplay !)",
          "4A. (Avec Start.gg / Challonge) Ouvrez le tiroir « 🎯 Match synchronisé » juste sous l’aperçu (filtrez par 📺 Stream ou 🔥 Ouverts), choisissez le match suivant et cliquez sur « ✓ Appliquer le match » — OU cliquez simplement sur « ⏭ Suivant » ! Cliquez aussi sur « ⚔️ Envoyer vers VS » (ou chargez-le dans VS Splash) pour afficher la prochaine affiche.",
          "4B. (Manuel / Sans API) Enregistrez tout nouveau joueur avec 💾, sélectionnez les deux joueurs suivants dans le menu déroulant Nom ▾ de la Base de joueurs (drapeaux, sponsor, personnage et avatar se remplissent automatiquement !), cliquez sur « ↺ Réinitialiser 0-0 » et choisissez la nouvelle puce de Round.",
          "5. Bouton de secours — « ⏮ Préc. » : vous avez cliqué sur Suivant trop tôt ou oublié de corriger/reporter le set précédent ? Cliquez sur « ⏮ Préc. » pour revenir immédiatement au match précédent avec son score EXACT restauré !",
          "6. Une fois les joueurs installés et leurs personnages sélectionnés, rebasculez OBS sur votre scène Gameplay — votre Scorebar entre proprement à 0–0, prêt pour le set suivant !"
        ],
        "tips": [
          "Charger un match de tournoi depuis Start.gg / Challonge ne modifie JAMAIS votre thème de Scorebar, vos couleurs, vos polices ni vos positions déplacées.",
          "Utilisez le bouton 🔒 Verrouiller sur la barre de match actif si vous souhaitez empêcher tout écrasement accidentel du match en cours."
        ]
      },
      {
        "id": "wf-between-matches",
        "icon": "📺",
        "shortTitle": "4. Rythme des scènes OBS",
        "title": "Étape 4 — Entre les matchs : VS Splash (1v1 / 2×2), Pools, Brackets et Inscrits",
        "badge": "RENDU DIFFUSION PRO",
        "diagram": "bracketsFlowDiagram",
        "what": "Comment exploiter les 4 modules visuels pendant les pauses et transitions de phases afin que votre stream reste toujours vivant et informatif.",
        "controls": [
          {
            "name": "👥 Pré-show → Liste des Inscrits (/brackets?mode=entrants)",
            "desc": "Avant le début des Pools (phase de poules), affichez la liste complète de TOUS les participants inscrits (32, 64, 256+) avec un défilement automatique fluide sur GPU pendant que les casters présentent les favoris et les seeds."
          },
          {
            "name": "📊 Pendant les Pools → Pools & Arbre de Pool (/brackets?mode=pools-groups)",
            "desc": "Affichez tous les tableaux Round Robin ou groupes à élimination côte à côte, ou zoomez sur un arbre de Pool précis. Dans Brackets, utilisez le 🛡️ Mode Brouillon pour consulter les mises à jour en privé et cliquez sur 🚀 Envoyer vers OBS uniquement lorsque vous êtes prêt."
          },
          {
            "name": "⚔️ Avant chaque set → VS Splash 1v1 (/vs.html)",
            "desc": "Affichez la carte d’affiche 1v1 plein écran avec les rendus de personnages (ou des photos personnalisées importées !), les drapeaux, les sponsors et le bilan face à face pendant que les joueurs branchent leurs manettes."
          },
          {
            "name": "🧩 Entrée en Top 8 → Matchups 2×2 (/vs.html?mode=matchup-2x2)",
            "desc": "Cliquez sur « Matchups 2×2 » dans VS Splash puis appuyez sur « 🧩 Importer Top 8 » pour afficher les 4 premiers sets du Top 8 (Winners Semis + Losers R1 = 8 joueurs !) sur un seul écran spectaculaire."
          },
          {
            "name": "🏆 Entre les sets Top 16 / Top 8 → Bracket en direct (/brackets)",
            "desc": "Cliquez sur « 🔄 Synchroniser les données » → « ✓ Appliquer Top 8 / Top 16 » → « 🚀 Envoyer vers OBS » afin que les spectateurs voient le bracket actualisé après chaque élimination. Les Brackets Redemption sont exclus automatiquement !"
          },
          {
            "name": "📋 Récapitulatif en cours d’événement → Classement (/brackets?mode=top16-table)",
            "desc": "Affiche le classement Top 8/16/32/64 en cours avec un badge automatique « CLASSEMENT PROVISOIRE » pendant le tournoi, puis « CLASSEMENT FINAL OFFICIEL » une fois terminé."
          }
        ]
      },
      {
        "id": "wf-team-battle",
        "icon": "🛡️",
        "shortTitle": "5. Guide Team Battle",
        "title": "Étape 5 — Gérer un Team Battle / Crew Battle (sans aucune confusion)",
        "badge": "TEMPS RÉEL · 1 CLIC",
        "what": "Guide complet et ultra-simple pour animer un affrontement Pays contre Pays, Région contre Région, Club contre Club ou un Crew Battle 5v5 sur Scorebars et VS Splash en temps réel.",
        "steps": [
          "1. Activez le mode Team Battle : dans Scorebars → Contrôle du Round, cochez « 🛡️ Plaque Team Battle ». La plaque du score collectif apparaît immédiatement dans OBS (en bas au centre par défaut pour ne jamais couvrir les barres de vie !).",
          "2. Configurez les deux équipes (une seule fois) : cliquez sur l’onglet « 🛡️ Équipes ». Saisissez le titre de l’événement et « Premier à combien de victoires ? » (ex. 5). Pour l’Équipe A et l’Équipe B, définissez le nom, le tag court, le drapeau Pays/Région ou le logo personnalisé, ainsi que 2 couleurs.",
          "3. Ajoutez les joueurs rapidement : saisissez-les manuellement OU passez sur « 📋 Base de joueurs » (filtrez par Région/Pays en 1 clic et cliquez sur + Ajouter !). Cliquez sur « ▶ Jouer » sur le premier joueur à entrer en lice.",
          "4. Retenez les DEUX seules commandes de score (ne les confondez jamais !) :\n   • LES GRANDS BOUTONS COLORÉS « +1 ESP » / « +1 FRA » (barre supérieure Team Battle OU dans Contrôle du Round) = SCORE D’ÉQUIPE (points collectifs). Une erreur ? Cliquez sur « −1 ».\n   • LES GRANDS BOUTONS ORANGE/VIOLET « +1 POINT J1 » / « +1 POINT J2 » (cockpit Scorebar normal en dessous) = SET FT INDIVIDUEL actuellement disputé.",
          "5. Lorsqu’un joueur remporte son FT : cliquez simplement sur « +1 ESP » (ou « +1 FRA ») ! Son équipe reçoit +1 point en direct dans OBS, le match est enregistré dans l’Historique et le score FT individuel se réinitialise automatiquement à 0–0.",
          "6. Faites entrer le joueur suivant : cliquez sur le bouton « ⏭ » juste à côté du menu déroulant du joueur actif (ou sélectionnez n’importe qui dans la liste). Son nom, son sponsor, ses drapeaux et son personnage se chargent instantanément dans le Scorebar !",
          "7. Entre les matchs sur VS Splash : passez VS Splash sur « 🛡️ Team Battle » pour afficher soit « 📋 Vue d’ensemble » (compositions complètes + victoires/défaites), soit « ⚔️ Match actif » (focus 1v1) avec fonds animés aux drapeaux d’équipe et export PNG 1920×1080 en 1 clic !"
        ],
        "tips": [
          "Vous souhaitez déplacer la plaque Team Battle à l’écran ? Ouvrez l’onglet inférieur « 🛡️ Plaque Team Battle » → choisissez parmi les 6 mises en page et cliquez sur l’une des 9 zones de l’écran (ou faites-la glisser directement sur l’aperçu à la souris !)."
        ]
      },
      {
        "id": "wf-closing",
        "icon": "🏅",
        "shortTitle": "6. PNG Top 8 & nettoyage",
        "title": "Étape 6 — Clôture de Grand Finals, PNG Top 8 / Vainqueur et réinitialisation propre",
        "badge": "APRÈS LE DIRECT",
        "diagram": "resultsFormatsDiagram",
        "what": "Comment conclure votre diffusion comme un major — afficher le Top 8 et la mise en avant du champion en direct dans OBS, exporter instantanément des PNG pour X/Instagram, sauvegarder l’historique des matchs et tout remettre au propre pour le prochain événement.",
        "steps": [
          "1. Synchronisation finale : une fois la Grand Finals reportée, cliquez une dernière fois sur « 🔄 Synchroniser les données » afin que le classement passe de PROVISOIRE à FINAL OFFICIEL.",
          "2. Chargez les résultats finaux : ouvrez l’onglet Résultats et cliquez sur « ✓ Appliquer le classement » — les places 1 à 8 (ou 12) se remplissent automatiquement avec les tags, pays, régions et personnages tout en conservant votre design visuel.",
          "3. Diffusez en direct dans OBS : passez sur votre scène Résultats (/top8) en 16:9 pour célébrer le Top 8 — ou basculez sur l’un des 6 designs dédiés « 👑 1 Joueur / Mise en avant Vainqueur » pour mettre le champion à l’honneur !",
          "4. Exportez vos visuels réseaux sociaux en 10 secondes : faites glisser chaque portrait de personnage pour le cadrer proprement, passez au format 4:5 (1080×1350 pour X/Instagram), 1:1 (Carré) ou 9:16 (Stories/Reels), puis cliquez sur « ⬇ Exporter PNG » !",
          "5. (Optionnel) Exportez l’historique des matchs : dans Tournois → Historique, exportez le journal complet CSV/JSON de chaque match joué en stream.",
          "6. Réinitialisation propre pour le prochain événement : cliquez sur « 🧹 Effacer le tournoi » → « Nettoyer complètement le tournoi (Recommandé) » pour supprimer anciens joueurs, brackets, pools et logos automatiques tout en conservant 100 % de vos designs, presets enregistrés, SFX et Base de joueurs !"
        ],
        "checklist": [
          {
            "id": "wf_srv",
            "label": "Pré-live : Start_Scorebar.bat lancé + scènes OBS 1920×1080 prêtes (« Désactiver lorsqu’elle n’est pas visible » DÉSACTIVÉ)"
          },
          {
            "id": "wf_packs",
            "label": "Pré-live : design du jeu choisi + Pack de personnages téléchargé hors ligne + SFX audio testés"
          },
          {
            "id": "wf_sync",
            "label": "Pré-live : Start.gg / Challonge connecté et chargé une fois (ou Base de joueurs / équipes Team Battle prêtes)"
          },
          {
            "id": "wf_live",
            "label": "En direct : toujours basculer OBS sur VS Splash / Brackets AVANT de charger les joueurs du match suivant"
          },
          {
            "id": "wf_close",
            "label": "Après le direct : Classement final appliqué, PNG Top 8 / Vainqueur exporté et nettoyage du tournoi effectué"
          }
        ]
      }
    ]
  },
  {
    "id": "obs",
    "icon": "🚀",
    "shortTitle": "Configuration OBS Studio",
    "badge": "COMMENCEZ ICI · OBS STUDIO",
    "title": "Intégration OBS Studio & démarrage rapide",
    "summary": "Guide visuel étape par étape pour ajouter les 5 overlays de FGC Open Scorebars dans OBS Studio en 1920×1080, configurer des transitions de scènes sans clignotement, intégrer le panneau de contrôle comme Dock OBS et suivre la check-list du jour de tournoi.",
    "topics": [
      {
        "id": "obs-browser-source",
        "icon": "🌐",
        "shortTitle": "Ajouter les Sources navigateur",
        "title": "Étape 1 — Ajouter les Sources navigateur dans OBS Studio (1920×1080)",
        "badge": "ESSENTIEL",
        "diagram": "obsBrowserProps",
        "what": "Chaque module de FGC Open Scorebars génère une page web transparente en 1920×1080 servie localement depuis votre PC (http://localhost:8787). OBS les charge grâce aux Sources navigateur.",
        "purpose": "Relie les visuels de votre stream au panneau de contrôle en temps réel, sans latence cloud, sans fond vert/incrustation chromatique et en toute autonomie même si l’onglet du panneau est fermé.",
        "steps": [
          "Démarrez le serveur local avec Start_Scorebar.bat (gardez la fenêtre du terminal ouverte pendant tout le stream).",
          "Dans OBS Studio, sélectionnez votre scène Gameplay, cliquez sur « + » dans Sources → Navigateur (Source navigateur), et nommez-la « FGC Scorebar ».",
          "Collez http://localhost:8787/ dans le champ URL, puis réglez Largeur sur 1920 et Hauteur sur 1080.",
          "Cochez « Contrôler l’audio via OBS » si vous souhaitez disposer des curseurs de volume SFX directement dans votre Mélangeur audio OBS.",
          "Laissez « Désactiver la source lorsqu’elle n’est pas visible » DÉCOCHÉ pour garantir des transitions de scènes instantanées et sans clignotement.",
          "Placez la source Scorebar AU-DESSUS de votre source Console / Capture de jeu, puis cliquez sur OK."
        ],
        "urls": [
          {
            "label": "1. Scorebar + Barre d’événement + Casters",
            "path": "/",
            "note": "À placer au-dessus de la Capture de jeu (1920×1080)"
          },
          {
            "label": "2. VS Splash (1v1, Matchups 2×2 & Team Battle)",
            "path": "/vs.html",
            "note": "Épinglez un mode précis avec ?mode=1v1, ?mode=matchup-2x2 ou ?mode=team-battle"
          },
          {
            "label": "3. Brackets, Pools, Classement & Liste des Inscrits",
            "path": "/brackets",
            "note": "Épinglez vos scènes avec ?mode=top8-de, ?mode=pools-groups, ?mode=top16-table ou ?mode=entrants"
          },
          {
            "label": "4. Résultats finaux (Visuel Top 8 / Top 12)",
            "path": "/top8",
            "note": "1920×1080 pour la diffusion 16:9 (export 4:5 via le bouton PNG)"
          },
          {
            "label": "5. Hub Audio & SFX dédié (Optionnel)",
            "path": "/audio.html",
            "note": "Une seule piste dans le Mélangeur OBS pour toutes les scènes lorsque le routage est réglé sur Hub dédié"
          }
        ],
        "tips": [
          "Utilisez le bouton « 📋 URL » dans VS Splash ou Brackets pour copier une URL épinglée sur un mode précis (ex. /brackets?mode=entrants) et ainsi créer des scènes OBS dédiées.",
          "Chaque overlay écoute /api/state via Server-Sent Events (SSE) — les modifications se propagent en quelques millisecondes."
        ],
        "warnings": [
          "Ne définissez jamais une Largeur/Hauteur inférieure à 1920×1080 dans les propriétés de la Source navigateur — si votre canevas est en 720p, conservez la source en 1920×1080 et appuyez sur Ctrl+F dans OBS pour l’ajuster proprement à l’écran.",
          "Si vous utilisez une transition Stinger dans OBS, réglez le délai d’entrée correspondant (ms) dans Scorebars → Style Studio → FX & Entrée afin que le Scorebar entre juste après la fin de votre Stinger."
        ]
      },
      {
        "id": "obs-scenes-dock",
        "icon": "📺",
        "shortTitle": "Scènes, Dock & raccourcis",
        "title": "Étape 2 — Scènes OBS recommandées, Dock personnalisé et raccourcis",
        "diagram": "obsSceneStack",
        "what": "Un flux multi-scènes dans OBS associé au Dock navigateur personnalisé intégré afin de piloter les scores, les écrans VS, les brackets et les files de tournoi directement depuis OBS Studio.",
        "purpose": "Supprime les allers-retours Alt+Tab pendant les matchs en direct et vous permet de passer proprement de Gameplay → VS Splash → Bracket/Pools → Résultats avec des animations d’entrée de qualité broadcast.",
        "steps": [
          "Dans le menu supérieur d’OBS Studio, ouvrez Docks → Docks navigateur personnalisés.",
          "Pour un dock opérateur ultra-compact dans OBS, créez un dock nommé « FGC Live Dock » avec l’URL http://localhost:8787/dock.html — personnalisez les sections affichées (Scores, sélecteur de joueur, @Handle, drapeaux Pays + Région, file de tournoi, contrôles Lecture/Pause/Suivant du Carrousel Brackets) dans Scorebars → OBS & LAN.",
          "Pour disposer de l’éditeur visuel complet dans OBS, ajoutez http://localhost:8787/panel.html (sur les largeurs étroites, la barre latérale Designs se replie automatiquement en onglet).",
          "Vous pouvez aussi ouvrir le panneau de contrôle ou l’OBS Live Dock sur un téléphone ou une tablette grâce au QR code disponible dans Scorebars → OBS & LAN."
        ],
        "controls": [
          {
            "name": "Alt + 1 / Alt + Shift + 1",
            "desc": "+1 / -1 point pour le Joueur 1 (lorsque le panneau a le focus)"
          },
          {
            "name": "Alt + 2 / Alt + Shift + 2",
            "desc": "+1 / -1 point pour le Joueur 2"
          },
          {
            "name": "Alt + S",
            "desc": "Inverser les côtés J1 ⇄ J2 (noms, sponsors, drapeaux, personnages, scores)"
          },
          {
            "name": "Alt + R",
            "desc": "Réinitialiser les scores du match à 0 - 0"
          },
          {
            "name": "Alt + H",
            "desc": "Afficher / masquer l’overlay Scorebar en douceur dans OBS"
          },
          {
            "name": "Alt + E",
            "desc": "Rejouer la chorégraphie d’entrée en direct dans OBS"
          }
        ],
        "urls": [
          {
            "label": "URL OBS Live Dock compact (Recommandé)",
            "path": "/dock.html",
            "note": "Configurable dans OBS & LAN · File, drapeaux, joueurs & Carrousel"
          },
          {
            "label": "URL du panneau de contrôle complet en Dock",
            "path": "/panel.html",
            "note": "OBS → Docks → Docks navigateur personnalisés"
          }
        ],
        "checklist": [
          {
            "id": "server",
            "label": "Start_Scorebar.bat est lancé et la pastille supérieure affiche « Serveur local OK »"
          },
          {
            "id": "sources",
            "label": "Scorebar (/), VS (/vs.html), Brackets (/brackets) et Résultats (/top8) sont ajoutés dans OBS en 1920×1080"
          },
          {
            "id": "shutdown",
            "label": "« Désactiver la source lorsqu’elle n’est pas visible » est DÉCOCHÉ sur toutes les Sources navigateur"
          },
          {
            "id": "audio",
            "label": "Le mode de routage audio est choisi dans Audio & SFX et testé via « 🔊 Tester & débloquer l’audio »"
          },
          {
            "id": "packs",
            "label": "Le Pack de personnages du jeu actif est téléchargé hors ligne dans VS Splash → Style Studio → Packs"
          },
          {
            "id": "trn",
            "label": "Start.gg / Challonge est connecté, la synchronisation des données vérifiée et « 🚀 Charger dans les overlays » testé"
          }
        ]
      }
    ]
  },
  {
    "id": "scorebars",
    "icon": "🎛",
    "shortTitle": "Scorebars",
    "badge": "ONGLET 1 · HUD DE MATCH EN DIRECT",
    "title": "Scorebars — Guide complet de diffusion",
    "summary": "Maîtrisez les 108 designs de Scorebars répartis sur 10 licences de jeux de combat (dont Tekken 8, SF6, 2XKO, Fatal Fury: CotW, Smash, Avatar, MK1, DBFZ, UMvC3 et GGST), l’Auto-Fit universel pour les pseudos longs, la barre rapide Jeu & Packs de personnages, l’alternance Drapeau ↔ Logo d’équipe/sponsor, la plaque Team Battle en temps réel, le Style Studio, l’export/import JSON de Mes Presets, l’Audio & SFX et l’OBS Live Dock/LAN.",
    "topics": [
      {
        "id": "sb-designs",
        "icon": "🎨",
        "shortTitle": "Designs de Scorebar",
        "title": "Bibliothèque de designs de Scorebar (108 designs · 10 profils de jeux + 🎨 Personnalisés)",
        "what": "Une bibliothèque déroulante à droite regroupant 108 scorebars broadcast calibrés sur les HUD de jeu pour Tekken 8, Street Fighter 6, 2XKO, Fatal Fury: CotW, Super Smash Bros. Ultimate, Avatar Legends, Mortal Kombat 1, Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 et Guilty Gear -Strive- — plus vos propres Scorebars personnalisés créés dans Overlay Studio. Tous les designs intègrent un Auto-Fit (ajustement auto du texte) automatique afin que les tags/sponsors longs ne soient jamais tronqués par « … ».",
        "purpose": "Vous permet d’épouser la géométrie exacte des barres de vie et l’énergie visuelle du jeu diffusé en un clic, sans aligner manuellement les blocs par-dessus le HUD.",
        "steps": [
          "Utilisez le menu déroulant Jeu (Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, Universel) ou tapez des mots-clés dans la barre de recherche.",
          "Filtrez grâce aux puces de catégorie : Tous, 🎨 Personnalisés, ★ Mes Presets, 👤 1v1, 👥 2v2 / Doubles, ⚡ Lames, Personnages ou Minimaliste.",
          "Cliquez sur n’importe quelle carte de design intégré ou personnalisé pour appliquer immédiatement sa mise en page d’origine, sa typographie et ses couleurs dans l’aperçu et dans OBS (cliquer de nouveau sur la carte active restaure proprement sa base enregistrée).",
          "Repliez la barre latérale avec « ✕ » sur les petits écrans ou les Docks OBS — elle bascule automatiquement dans un onglet « 🎨 Designs »."
        ],
        "modifies": "Modifie state.theme et applique les paramètres d’usine du design (géométrie, profil HUD, couleurs par défaut, polices et mode 1v1 ou 2v2). Ne supprime jamais les noms ni les scores des joueurs.",
        "when": "Exemple : pour passer de Tekken 8 en 1v1 à 2XKO en duo — sélectionnez « 2XKO » et filtrez « 👥 2v2 / Doubles » afin que les champs partenaire et le dégagement des doubles barres de vie s’activent automatiquement.",
        "tips": [
          "Choisissez les designs « Personnages » si vous voulez intégrer les portraits de personnages dans le HUD ; préférez « Minimaliste » lorsque le jeu possède déjà un haut d’écran très chargé.",
          "Avant de tester un nouveau design officiel après une personnalisation poussée, cliquez sur « 💾 Enregistrer » en haut de la barre latérale pour sauvegarder votre style dans ★ Mes Presets."
        ]
      },
      {
        "id": "sb-preview",
        "icon": "👁️",
        "shortTitle": "Aperçu en direct",
        "title": "Aperçu interactif et commandes directes sur le canevas",
        "what": "Un moniteur broadcast 16:9 en direct intégrant index.html?preview=1 par-dessus de véritables captures de gameplay au choix (Tekken 8, SF6, 2XKO, Smash, etc.) afin de vérifier l’alignement sur le HUD avant le direct.",
        "purpose": "Vous permet de cliquer sur n’importe quel élément du scorebar pour ouvrir directement ses réglages, ou de déplacer et redimensionner les ailes, la plaque centrale, la Barre d’événement et les Casters directement à l’écran.",
        "controls": [
          {
            "name": "Sélecteur d’arrière-plan (Tekken 8 / SF6 / …)",
            "desc": "Maquette de gameplay visible uniquement dans le panneau derrière le scorebar transparent afin de vérifier le dégagement des barres de vie (n’apparaît jamais dans OBS !)."
          },
          {
            "name": "🎯 Éditer",
            "desc": "Active le clic d’inspection : cliquer sur J1, J2, le Round, les Drapeaux, la Barre d’événement ou les Casters ouvre la section correspondante du Style Studio ou de l’onglet."
          },
          {
            "name": "✋ Déplacer",
            "desc": "Vous permet de déplacer des groupes entiers (Aile J1, Aile J2, Centre, Barre d’événement, Casters) directement sur le canevas 16:9 — fonctionne à l’identique sur les presets intégrés et les Scorebars personnalisés ! Double-cliquez sur un groupe pour le réinitialiser à (0, 0)."
          },
          {
            "name": "⇄ Miroir",
            "desc": "Reproduit symétriquement les déplacements horizontaux et largeurs de J1 et J2 pour garder les deux côtés parfaitement équilibrés."
          },
          {
            "name": "↺ (Réinitialiser les positions)",
            "desc": "Réinitialise les décalages et largeurs déplacés manuellement vers la disposition d’origine du design actif."
          },
          {
            "name": "📐 Repères & 🔍 HUD",
            "desc": "Repères trace des guides d’alignement et zones de sécurité broadcast ; HUD zoome/recadre le moniteur de près sur le scorebar supérieur."
          },
          {
            "name": "📌 Épingler & ⬇ PNG",
            "desc": "Épingler maintient l’aperçu fixe pendant le défilement des réglages ; ⬇ PNG exporte une capture PNG transparente en 1920×1080."
          }
        ],
        "modifies": "Les modifications dans l’aperçu Scorebar (scores, noms, Style Studio, décalages de déplacement) se synchronisent immédiatement sur /api/state et votre Source navigateur OBS en direct. L’arrière-plan de maquette, les Repères, le zoom HUD et l’épinglage sont uniquement des aides locales du panneau.",
        "when": "À utiliser avant le direct pour calibrer le scorebar sur votre capture de jeu exacte ; basculez « 👁 Overlay ON/OFF » dans la barre supérieure si vous souhaitez masquer l’overlay OBS pendant le repositionnement."
      },
      {
        "id": "sb-style-colors",
        "icon": "🎨",
        "shortTitle": "Style : Couleurs & surface",
        "title": "Style Studio — Couleurs et surface",
        "badge": "STYLE STUDIO",
        "what": "Le moteur de surface et de palette de Scorebars : il contrôle le matériau de surface, l’angle du dégradé, le flou/l’opacité du verre dépoli et les couleurs individuelles de la surface des plaques, de J1, de J2, du Centre, du Texte et des Sponsors.",
        "purpose": "Permet de rhabiller n’importe lequel des 92 designs intégrés — ou vos propres Scorebars personnalisés — aux couleurs de votre tournoi (bleu roi et or, magenta cyber, verre dépoli clair, etc.) sans écrire une ligne de CSS.",
        "steps": [
          "Cochez « Activer les couleurs et surfaces personnalisées » afin que votre palette personnalisée remplace les réglages d’origine du design actif.",
          "Choisissez un mode de surface : Dégradé, Uni, Verre dépoli, Métallique ou Fond du thème (conserve le fond d’origine tout en vous laissant recolorer les accents).",
          "Cliquez sur une palette de dégradé rapide en 1 clic ou personnalisez Couleur A / Couleur B, l’angle (0°–360°), le flou du verre, l’opacité de la bordure et l’opacité de la surface.",
          "Affinez les paires de couleurs d’accent J1 & J2, les couleurs de la Plaque centrale, le texte des noms et la couleur du Sponsor / Tag."
        ],
        "modifies": "Met à jour les variables de couleur, dégradé, verre dépoli et opacité dans state.style sur l’ensemble des ailes du Scorebar, la plaque centrale et les calques de texte.",
        "tips": [
          "Utilisez « ⇄ Inverser » sur la surface de plaque ou « ⇄ Échanger les couleurs J1/J2 » pour permuter rapidement vos palettes.",
          "Décocher « Activer les couleurs et surfaces personnalisées » restaure proprement la palette d’origine du design sans effacer vos choix de couleurs enregistrés.",
          "Vous utilisez un Scorebar personnalisé ? La barre « 🎨 Couleurs des pièces personnalisées en direct » vous permet de teinter chaque pièce indépendamment (même par-dessus une palette Dégradé/Unie !), de réinitialiser une pièce avec ✕ ou de cliquer sur « 💾 Enregistrer dans le personnalisé » pour figer durablement votre rendu !"
        ]
      },
      {
        "id": "sb-style-fonts",
        "icon": "🔤",
        "shortTitle": "Style : Polices",
        "title": "Style Studio — Polices et polices PC personnalisées",
        "badge": "STYLE STUDIO",
        "what": "Contrôle la police des noms/rounds, la police des chiffres de score, l’échelle typographique, l’espacement des lettres, les majuscules, l’italique, l’inclinaison du score et l’ombre portée, et vous permet d’importer ou de sélectionner des polices locales de votre PC.",
        "purpose": "Garantit la lisibilité des tags longs sur les streams 720p/1080p et permet aux tournois d’utiliser leur typographie de marque officielle .TTF/.OTF/.WOFF2 dans Scorebars, VS Splash, Brackets et Résultats.",
        "steps": [
          "Choisissez des polices distinctes pour les noms et les scores, puis ajustez l’échelle de police et l’espacement des lettres.",
          "Activez ou désactivez les majuscules, l’italique, l’inclinaison des scores et la profondeur de l’ombre du texte.",
          "Pour ajouter votre propre police : cliquez sur « ⬆ Importer une police » (.ttf/.otf/.woff2) afin de l’installer dans data/fonts/ (compatible automatiquement avec OBS et les appareils LAN), ou utilisez « 💻 Police locale du PC » pour les polices installées sous Windows."
        ],
        "modifies": "La police des noms, l’échelle, l’espacement, les majuscules et l’italique modifient les noms de joueurs, sponsors et libellés de round. La police des scores et leur inclinaison modifient les blocs numériques. Les polices PC importées deviennent globalement disponibles dans les 4 studios visuels."
      },
      {
        "id": "sb-style-shape",
        "icon": "📐",
        "shortTitle": "Style : Forme & HUD",
        "title": "Style Studio — Forme, géométrie HUD, plaque centrale, drapeaux et Match Point",
        "badge": "STYLE STUDIO",
        "what": "Studio structurel de précision qui contrôle la mise en page globale du Scorebar, la forme des ailes, l’inclinaison des lames extérieures, l’emplacement des blocs de score, les dimensions/le style de la plaque centrale de round, 6 modes d’intégration des drapeaux, le badge Match Point et les commandes dédiées à Smash.",
        "purpose": "Adapte n’importe quel scorebar au pixel près à vos habillages, webcams joueurs ou différents HUD de jeux.",
        "controls": [
          {
            "name": "Géométrie HUD globale",
            "desc": "Disposition, Forme, Lame extérieure, Position du score, Bordure, Code ISO, Échelle, Décalage Y, Largeur des ailes, Écart central (rapprocher/éloigner du centre), Épaisseur verticale (hauteur réelle sans distorsion des textes/drapeaux/cercles + mise à l'échelle proportionnelle et hauteur centrale liée en option), Décalage vertical des ailes (Y), Inclinaison et Opacité."
          },
          {
            "name": "Studio Plaque centrale",
            "desc": "Échelle, taille de police, largeur, hauteur, marges internes, décalages X/Y, style, rayon, bordure, lueur, disposition et couleurs dédiées de la plaque centrale."
          },
          {
            "name": "Styles d’intégration des drapeaux (6 modes)",
            "desc": "Change la manière dont les drapeaux pays et régionaux s’intègrent dans l’aile (badge net, coupe pleine hauteur, fondu d’arrière-plan, etc.) ainsi que l’ajustement du drapeau."
          },
          {
            "name": "Indicateur Match Point",
            "desc": "Choisissez le style du badge, sa couleur et un libellé personnalisé (ex. MATCH POINT / GAME POINT) affiché automatiquement lorsqu’un joueur est à 1 point de la victoire."
          },
          {
            "name": "Disposition Super Smash (designs Smash)",
            "desc": "Position du drapeau, mode logo et position des infos pensés pour les plaques inférieures/supérieures de Super Smash Bros. Ultimate."
          }
        ],
        "modifies": "Modifie les propriétés CSS géométriques personnalisées et les options de mise en page dans state.style et state.centerPlate pour le Scorebar en direct."
      },
      {
        "id": "sb-style-flagfade",
        "icon": "🌊",
        "shortTitle": "Fondu drapeau & Logo d’équipe",
        "title": "Style Studio — Fondu drapeau et alternance Drapeau ↔ Logo d’équipe / sponsor",
        "badge": "STYLE STUDIO · DRAPEAUX",
        "diagram": "flagSponsorCycleDiagram",
        "what": "Combine l’éditeur en direct du Fondu drapeau J1/J2 avec le sous-menu pliable « 🏷️ Drapeau ↔ Logo d’équipe / sponsor » (DÉSACTIVÉ par défaut), qui alterne en douceur le drapeau d’un joueur avec son logo d’équipe/sponsor local dès que son Sponsor/Tag correspond à un logo présent dans data/branding/.",
        "purpose": "Vous permet de sculpter un fondu de drapeau net pour un contraste maximal des noms ET de mettre automatiquement en valeur les logos d’équipe des joueurs (ex. UYU, FaZe, Liquid) en parfaite synchronisation entre J1/J2 et les overlays — sans jamais afficher de trou vide ni d’icône cassée.",
        "steps": [
          "Pour le Fondu drapeau : vérifiez que le Style d’intégration des drapeaux (dans Forme & HUD) utilise un mode Fondu drapeau, puis réglez la direction du fondu, la courbe d’accélération, le maintien plein, la fin du fondu, le zoom et la fusion de couleur sur le moniteur J1/J2 en direct.",
          "Pour Drapeau ↔ Logo d’équipe/sponsor : ouvrez le sous-menu pliable « 🏷️ Drapeau ↔ Logo d’équipe / sponsor » en bas de Fondu drapeau (ou cliquez sur le raccourci « 🏷️ Drapeau ↔ Logo d’équipe » dans Contrôle du Round → Drapeaux) puis activez l’interrupteur.",
          "Réglez l’intervalle d’alternance (2 à 30 s, 5 s par défaut) et le style de transition (✨ Fondu enchaîné ou ⚡ Instantané).",
          "Importez un logo d’équipe directement depuis le sous-menu en saisissant son tag (ex. UYU) puis en cliquant sur « ⬆ Importer un logo d’équipe » (enregistré dans data/branding/team_uyu.png), ou déposez uyu.png / .webp / .svg / .jpg directement dans data/branding/. Spécifications recommandées : PNG/WebP/SVG transparent, de 256×256 à 512×512 px (recadré au plus près). Limites imposées : de 48×48 à 1024×1024 px et 1 Mo maximum.",
          "Utilisez « 🎯 Cadrage et alignement du logo » (Ajustement Contenir / Remplir bord à bord, marge intérieure, zoom, décalage X/Y, angle d’inclinaison — mis en miroir automatiquement entre J1 et J2) ainsi que « 👁 Maintenir le logo (Aperçu) » pour aligner votre logo au ras de n’importe quelle lame de Scorebar sans perturber OBS !",
          "La correspondance intelligente des tags normalise automatiquement [UYU], UYU |, uyu. et les tags multi-sponsors comme « Red Bull | UYU » (en ignorant les éléments d’un seul caractère et les logos de tournoi en cache event_*). Si aucun logo ne correspond ou si une image échoue à charger, l’overlay reste discrètement sur le drapeau normal !"
        ],
        "modifies": "Enregistre les masques de fondu de drapeau et les paramètres flagSponsor* (alternance, intervalle, transition, ajustement, zoom, X/Y, angle, marge) dans la couche 2 state.style (conservés dans le JSON de Mes Presets). S’applique à Scorebars (natifs, Smash, Overlays personnalisés), aux badges VS Splash, aux badges Brackets, aux petits badges de drapeau de Résultats (sans jamais remplacer les grands drapeaux décoratifs d’arrière-plan de carte !) et à l’OBS Live Dock. Les exports PNG statiques 1:1 se verrouillent toujours proprement sur le drapeau."
      },
      {
        "id": "sb-style-fx",
        "icon": "✨",
        "shortTitle": "Style : FX & Entrée",
        "title": "Style Studio — FX, texture de surface, Score Pop et entrée de scène OBS",
        "badge": "STYLE STUDIO",
        "what": "Configure la chorégraphie automatique d’entrée de scène OBS (animation, délai, durée), les effets visuels cumulables (Lueur, Reflet, Bordure animée), les textures de surface et les animations Score Pop au « +1 Point ».",
        "purpose": "Apporte une vraie finition broadcast à votre stream — en synchronisant l’apparition du scorebar avec vos transitions Stinger OBS et en donnant de l’impact à chaque point marqué.",
        "controls": [
          {
            "name": "Zone de transition de scène",
            "desc": "Style d’animation d’entrée, Délai d’entrée (en ms — à caler sur le point de coupe de votre Stinger OBS !), durée et bouton « ▶ Tester l’entrée »."
          },
          {
            "name": "FX visuels (cumulables)",
            "desc": "Intensité de la lueur, balayage de reflet métallique animé et effet de bordure animée."
          },
          {
            "name": "Texture de surface",
            "desc": "Surcouches subtiles carbone, grille, trame demi-teinte ou lignes de balayage par-dessus le matériau de plaque."
          },
          {
            "name": "Animation Score Pop (+1 Point)",
            "desc": "Pop élastique + flash, rotation 3D, défilement vertical de compteur, onde de choc ou instantané, avec curseur de durée et bouton « ▶ Tester »."
          }
        ],
        "warnings": [
          "Les 87 designs n’affichent pas tous chaque texture ou effet de bordure de manière identique — les designs ultra-minimalistes ou à lames transparentes conservent volontairement des bordures discrètes."
        ]
      },
      {
        "id": "sb-presets",
        "icon": "💾",
        "shortTitle": "Mes Presets & Packs",
        "title": "Mes Presets et Packs de diffusion combinés pour tournois",
        "what": "Deux outils de presets reliés entre eux : Scorebars → Style Studio → 💾 Mes Presets (pour les presets individuels de Scorebar + Export/Import JSON) et la fenêtre « 📦 Mes Presets » dans l’en-tête supérieur (pour les presets par module ET les Packs de diffusion combinés couvrant Scorebar, VS Splash, Brackets et Résultats).",
        "purpose": "Conserve vos couleurs personnalisées, polices, géométrie, effets et positions déplacées afin que vous puissiez changer de tournoi ou de jeu en 1 clic sans rien reconstruire.",
        "steps": [
          "Pour enregistrer un style de Scorebar : ouvrez Style Studio → 💾 Mes Presets (ou cliquez sur « 💾 Enregistrer » dans la barre latérale Designs), saisissez un nom et cliquez sur « 💾 Enregistrer le style actuel ».",
          "Pour enregistrer un Pack de tournoi complet : cliquez sur « 📦 Mes Presets » dans l’en-tête supérieur, cochez les modules à inclure (Scorebar, VS, Brackets, Résultats), nommez votre pack et cliquez sur « 💾 Enregistrer le pack ».",
          "Pour partager ou sauvegarder : utilisez « ⬇ Exporter JSON » et « ⬆ Importer JSON » (disponibles à la fois dans Style Studio → Mes Presets et dans la fenêtre des Packs).",
          "Pour recharger plus tard : cliquez sur n’importe quelle carte dans « ★ Mes Presets » depuis la barre latérale ou la fenêtre. Charger un preset n’écrase JAMAIS les noms des joueurs en direct, les scores ni les résultats du bracket."
        ],
        "warnings": [
          "Sélectionner un design officiel dans la bibliothèque Designs remplace vos personnalisations visuelles non enregistrées par les valeurs par défaut de ce design — sauvegardez toujours dans Mes Presets avant si vous souhaitez conserver vos réglages.",
          "Le renommage direct d’un preset sur place n’est pas encore disponible : pour renommer un preset, appliquez-le, enregistrez-le sous le nouveau nom, puis supprimez l’ancienne entrée."
        ]
      },
      {
        "id": "sb-casters",
        "icon": "🎙",
        "shortTitle": "Casters & Événement",
        "title": "Studio Casters et Barre d’événement (Tiers inférieur)",
        "what": "Un onglet opérationnel et d’habillage dans Scorebars qui affiche une Barre d’événement adaptative (Titre du tournoi, Sous-titre, Bandeau défilant/Ticker, Logo d’événement) ainsi qu’un cartouche Casters (jusqu’à 3 casters/hosts avec Nom, @Handle et Rôle) dans la même Source navigateur OBS « / ».",
        "purpose": "Affiche proprement l’habillage de l’événement et les noms des commentateurs grâce à une logique anti-chevauchement automatique évitant toute collision entre la Barre d’événement, les Casters et les scorebars Smash placés en bas.",
        "steps": [
          "Activez ou masquez la Barre d’événement et/ou les Casters à l’aide des interrupteurs en haut (ou des cases « Barre inférieure » / « Casters » dans le Cockpit de match).",
          "Renseignez le Titre de l’événement, le Sous-titre, le Bandeau (Ticker) et choisissez ou synchronisez automatiquement le logo via « 🎨 Choisir le logo » (Studio Logo d’événement).",
          "Saisissez jusqu’à 3 commentateurs (Nom, @Handle, Rôle), choisissez le séparateur et l’icône de micro, puis cliquez sur « Tester les deux » pour prévisualiser leurs transitions d’entrée."
        ],
        "modifies": "Met à jour state.eventBar et state.commentators affichés sur index.html (Source navigateur Scorebar)."
      },
      {
        "id": "sb-audio-sfx",
        "icon": "🔊",
        "shortTitle": "Audio & SFX",
        "title": "Moteur Audio broadcast & Effets sonores personnalisés (compatible OBS)",
        "diagram": "audioRoutingDiagram",
        "what": "Un moteur sonore broadcast complet et sans dépendance comprenant 16 effets sonores de jeux de combat intégrés, l’import de fichiers audio personnalisés (MP3/WAV/OGG/M4A/WEBM jusqu’à 6 Mo dans data/sfx/), 8 déclencheurs automatiques d’événements, un Soundboard en direct, 5 Packs sonores en un clic, des surcharges par preset et des SFX signature par joueur.",
        "purpose": "Déclenche des effets sonores nets lors des ajouts de points, du Match Point, de la Victoire, des changements de round, du VS Splash et des révélations de Résultats, avec une déduplication stricte côté serveur afin qu’OBS ne produise jamais de double écho ni de sons fantômes au rechargement.",
        "controls": [
          {
            "name": "Audio principal & Routage",
            "desc": "Activer les SFX, Couper le son en direct, Volume principal, Couper dans les aperçus du panneau, Délai anti-spam (ms) et 3 modes de routage OBS (Intelligent par overlay / Source unique / Hub dédié /audio.html)."
          },
          {
            "name": "Soundboard rapide en direct",
            "desc": "Cliquez sur un pad pour jouer le son en direct dans OBS ; faites Shift+Clic pour le pré-écouter localement dans votre navigateur sans le diffuser sur le stream."
          },
          {
            "name": "8 déclencheurs automatiques d’événements",
            "desc": "Point marqué, Annulation/Réinitialisation de score, Match Point, Début de match, Victoire, Changement de round, VS Splash et Révélation des résultats — chacun avec ▶ aperçu local et 📡 test OBS en direct."
          },
          {
            "name": "Bibliothèque de SFX personnalisés",
            "desc": "Glissez-déposez ou importez des extraits audio personnalisés stockés durablement dans data/sfx/."
          },
          {
            "name": "Priorité par preset et par joueur",
            "desc": "Associez des packs sonores personnalisés à certains presets de Scorebar ou à des joueurs précis. Ordre de priorité : Nom du joueur > Emplacement J1/J2 > Preset actif > Global."
          }
        ],
        "warnings": [
          "Politique de lecture automatique du navigateur : cliquez une fois sur « 🔊 Tester & débloquer l’audio » si vous souhaitez pré-écouter les sons dans le panneau de contrôle. Dans OBS Studio, cochez toujours « Contrôler l’audio via OBS » dans les propriétés de la Source navigateur afin que le Mélangeur audio OBS reçoive le son.",
          "Si vous laissez Scorebar, VS et Résultats ouverts simultanément et souhaitez un seul curseur dans le mélangeur pour toutes vos scènes, réglez le routage sur « Hub Audio OBS dédié » et ajoutez http://localhost:8787/audio.html."
        ]
      },
      {
        "id": "sb-players",
        "icon": "👥",
        "shortTitle": "Joueurs & Cockpit de match",
        "title": "Cockpit de match et Base de joueurs enregistrés",
        "what": "Les panneaux de saisie de match en direct (J1 à gauche, Contrôle du Round au centre, J2 à droite), ainsi que l’onglet Joueurs enregistrés (#tab-players) et le tiroir de sélection de matchs synchronisés.",
        "purpose": "Sépare la saisie manuelle rapide des données synchronisées de tournoi afin de gérer aussi bien des tournois locaux à la main que des matchs Start.gg/Challonge synchronisés en 1 clic.",
        "controls": [
          {
            "name": "Champs du cockpit J1 / J2",
            "desc": "Sponsor/Tag, Nom, sélecteur rapide de joueur, 💾 Enregistrer en base, Drapeau Pays (252) + Région/État (3 148) + 8 drapeaux vectoriels hors ligne Pirate & Mème, statut Bracket [W]/[L], menu déroulant « Personnage » propre (synchronisé avec le Jeu/Pack actif), Costume/Variante, Seed #, Pronoms, @Handle en ligne, import d’avatar de profil, score +1/-1, ainsi que les champs Partenaire 2v2 sur les designs Doubles."
          },
          {
            "name": "🎮 Barre rapide Jeu / Pack & onglet 📦 Packs de personnages",
            "desc": "Juste sous le cockpit J1/J2 se trouvent une barre rapide Jeu / Pack actif en 1 clic (visible en mode Simple et Complet) et un onglet complet « 📦 Packs de personnages » (189+ jeux, Packs personnalisés, téléchargement hors ligne et attribution rapide J1/J2). Changer de jeu se synchronise automatiquement sur Scorebars, VS Splash, Résultats et Brackets !"
          },
          {
            "name": "Contrôle du Round central & options d’affichage",
            "desc": "Libellé du round, Format (FT2/FT3/FT5/BO3/BO5), ⇄ Inverser les côtés, ↺ Réinitialiser les scores, sélecteur de Stage Smash, Mode drapeau + raccourci vers Drapeau ↔ Logo d’équipe, et cases d’affichage pour Format, Match Point, Personnages, Stocks, Variante, Seed, @Handle, Pronoms, Stage, Bandeau méta, Barre d’événement et Casters."
          },
          {
            "name": "Tiroir Match synchronisé + ⏮ Préc. / ⏭ Suivant",
            "desc": "Sélecteur visuel par cartes de match (Stream / Ouverts / Terminés / Tous + Recherche) chargeant les sets directement depuis Start.gg, Challonge, Parry.gg ou Démo sans toucher aux styles visuels. ⏮ Préc. restaure le set précédent et son score en cas d’avance par erreur."
          },
          {
            "name": "Onglet Joueurs (Base enregistrée)",
            "desc": "Liste tous les joueurs enregistrés via 💾 ou importés depuis Tournois (data/players.json, jusqu’à 400). Cliquez sur J1/J2 pour remplir manuellement. Lors du chargement d’un match depuis Start.gg, Challonge ou Parry.gg, la correspondance se fait automatiquement par pseudo (insensible à la casse) : les données du tournoi priment lorsqu’elles existent, et votre base locale complète automatiquement les champs vides (personnage, région ou avatar). L’OBS Live Dock lit players.json en lecture seule et les SFX par joueur sont enregistrés séparément dans Audio et SFX."
          }
        ],
        "modifies": "Modifie state.p1, state.p2, state.round, state.format et les options d’affichage. Les modifications manuelles restent toujours possibles même lorsqu’un set de tournoi est lié."
      },
      {
        "id": "sb-team-battle",
        "icon": "🛡️",
        "shortTitle": "Mode Team Battle",
        "title": "Mode Team Battle dans Scorebars (score collectif + individuel)",
        "badge": "NOUVEAU · MODE PARTAGÉ",
        "what": "Un mode de compétition broadcast dédié aux affrontements pays contre pays, région contre région, club ou crew battles. Il affiche une bannière de score collectif d’équipe aux côtés du Scorebar FT individuel actif, en partageant le même jeu de données en direct avec VS Splash.",
        "purpose": "Sépare totalement le score global des équipes des manches du match FT en cours — impossible de réinitialiser ou de perdre le score collectif en changeant de joueur.",
        "steps": [
          "Dans CONTRÔLE DU ROUND, cochez 🛡️ Plaque Team Battle pour activer Team Battle EN DIRECT et en temps réel dans votre aperçu comme dans OBS — aucun bouton Publier séparé ! Décocher cette case masque proprement la plaque en temps réel tout en conservant tous les scores d’équipe et l’historique.",
          "Juste sous la case dans CONTRÔLE DU ROUND, utilisez les boutons directs +1 / −1 pour ajouter ou retirer des points d’équipe en 1 clic, réglez indépendamment le Team Match Point de l’Équipe A / Équipe B en mode Auto/Manuel/Désactivé, ou cliquez sur ⚙️ Éditer la plaque pour accéder directement au style.",
          "Dans l’onglet inférieur dédié « 🛡️ Plaque Team Battle », choisissez parmi 6 mises en page broadcast (Dock broadcast, Ailes lames, Pilule compacte, Badges séparés, Bug d’angle TV, Bande minimaliste), 3 modes d’harmonie visuelle (Suivre le Scorebar actif / Thème Team Battle / Palette personnalisée), une carte de placement en 9 zones (3×3, par défaut ⬇ Bas centre), le glisser-déposer direct à la souris sur l’aperçu 16:9, les polices PC personnalisées, les couleurs et les FX Match Point — le tout mis à jour en direct dans OBS.",
          "Dans la barre supérieure Team Battle, cliquez sur les grands boutons colorés +1 / −1 juste à côté du score de chaque équipe pour attribuer ou annuler des points d’équipe instantanément, choisissez qui joue (ou cliquez sur ⏭ Suivant) et continuez de piloter les points FT individuels juste en dessous dans le cockpit Scorebar J1 / J2 habituel, sans aucune redondance."
        ],
        "modifies": "Les modifications s’enregistrent automatiquement dans data/team-battle.json et se diffusent EN DIRECT et en temps réel vers les Sources navigateur OBS Scorebar et VS Splash."
      },
      {
        "id": "sb-obs-lan",
        "icon": "📡",
        "shortTitle": "OBS & Télécommande LAN",
        "title": "OBS et télécommande mobile / tablette sur réseau local (LAN)",
        "what": "Tableau de bord central regroupant les 5 URL de Sources navigateur OBS, le configurateur personnalisable de l’OBS Live Dock (/dock.html), les raccourcis clavier et un QR code hors ligne généré automatiquement vers l’adresse IP Wi-Fi/LAN locale de votre PC (port 8787).",
        "purpose": "Vous permet de choisir exactement les sections affichées dans l’OBS Live Dock (Scores, sélecteur de joueur, @Handle, drapeaux Pays + Région, file de tournoi, contrôles en direct du Carrousel Brackets) et permet à un co-organisateur de gérer les scores depuis un téléphone ou une tablette sur le Wi-Fi local sans toucher au PC de stream.",
        "steps": [
          "Connectez votre téléphone ou tablette exactement au même routeur Wi-Fi / réseau local que le PC de stream.",
          "Ouvrez Scorebars → 📡 OBS & LAN et scannez le QR code (cliquez sur « 🔍 Agrandir le QR » pour le scanner à distance).",
          "Si votre PC possède plusieurs cartes réseau (les VPN comme Radmin/Hamachi/WSL sont ignorés automatiquement), cliquez sur une autre puce d’adresse IP sous le QR si nécessaire.",
          "Si le navigateur mobile n’aboutit pas, cliquez sur « 🛡️ Copier le correctif pare-feu » et exécutez cette règle Windows PowerShell d’une ligne pour ouvrir le port TCP 8787 sur votre réseau local."
        ],
        "warnings": [
          "La télécommande LAN fonctionne strictement sur votre réseau local (elle n’envoie jamais vos données sur Internet). Les réseaux Wi-Fi publics de salle activant « AP Isolation / Client Isolation » peuvent bloquer la communication entre appareils — utilisez un routeur local dédié ou un partage de connexion sur place."
        ]
      }
    ]
  },
  {
    "id": "vs",
    "icon": "⚔️",
    "shortTitle": "VS Splash",
    "badge": "ONGLET 2 · ÉCRAN VS & TABLEAU 2×2",
    "title": "VS Splash (Écran VS) — Guide d’intro 1v1 et Matchups 2×2",
    "summary": "Créez des écrans VS Splash 1v1 percutants et des tableaux Matchups 2×2 à 4 matchs pour le Top 8 à travers 48 designs et plus de 240 jeux, avec cadrage par glisser-déposer direct sur le canevas, préservation indépendante du Style Studio entre 1v1 et 2×2, et export PNG 1080p.",
    "topics": [
      {
        "id": "vs-concepts",
        "icon": "⚔️",
        "shortTitle": "1v1 vs Matchups 2×2",
        "title": "Notions générales : 1v1 VS vs Matchups 2×2 (distinction importante !)",
        "diagram": "vsModesDiagram",
        "what": "VS Splash (Écran VS) affiche des visuels d’affiche plein écran 1920×1080 sur /vs.html selon deux modes distincts : ⚔️ 1v1 VS (une présentation spectaculaire d’un seul match entre J1 et J2) et 🧩 Matchups 2×2 (une grille 2×2 affichant 4 matchs simultanés du bracket Top 8 — soit 8 portraits de joueurs au total).",
        "purpose": "Utilisez 1v1 VS juste avant le début d’un match (ou pendant les pauses comme « Prochain match »), et utilisez Matchups 2×2 pour annoncer les affiches d’ouverture du Top 8, des quarts de finale ou des finales en stream et sur les réseaux sociaux.",
        "controls": [
          {
            "name": "🎮 Direct / ⏭ File / ✏️ Personnalisé (1v1)",
            "desc": "Direct reflète le match actif de votre Scorebar ; File affiche le match suivant choisi dans votre tiroir Match VS synchronisé sans toucher au Scorebar en direct ; Personnalisé vous laisse saisir manuellement n’importe quelle affiche ponctuelle."
          },
          {
            "name": "⚔️ Tiroir Match VS synchronisé",
            "desc": "Sélecteur visuel filtrable (Stream / Ouverts / Terminés / Tous) avec « ⚔️ Envoyer vers VS » et « 🧩 Appliquer Top 8 (2×2) » en 1 clic."
          }
        ],
        "warnings": [
          "Précision importante : « Matchups 2×2 » dans VS Splash est un tableau de 4 matchs du Top 8 (4 cartes × 2 joueurs = 8 portraits), et NON un écran VS unique pour un match d’équipe 2v2. Pour les matchs en équipes 2v2 / Doubles, utilisez Scorebars → filtre « 👥 2v2 / Doubles ». Un mode dédié Équipes 2v2 pour VS 1v1 n’est pas encore implémenté."
        ]
      },
      {
        "id": "vs-preview",
        "icon": "👁️",
        "shortTitle": "Aperçu & glisser-déposer",
        "title": "Aperçu VS, clic d’inspection, glisser-déposer direct et export PNG",
        "what": "Un canevas 16:9 interactif intégrant vs.html?preview=1 où chaque calque visuel (Fond, Cadre, Séparateur, Emblème VS, En-tête, Personnages J1/J2, Plaques, Drapeaux, Logo d’événement et les 8 portraits de Matchups 2×2) peut être cliqué ou déplacé directement.",
        "purpose": "Élimine les tâtonnements aux curseurs : faites glisser directement un portrait de personnage jusqu’à ce que le visage soit cadré à la perfection, utilisez la molette de la souris pour zoomer en mode 2×2 ou cliquez sur le logo d’événement pour le remplacer.",
        "steps": [
          "Gardez « 🎯 Éditer » et « ✋ Déplacer » activés dans la barre d’outils VS.",
          "Cliquez sur n’importe quel élément de l’aperçu (ou utilisez les puces d’accès rapide sous le canevas) pour ouvrir directement l’onglet correspondant du Style Studio.",
          "Faites glisser les personnages, plaques, emblème VS ou en-tête directement à l’endroit voulu.",
          "Cliquez sur « ⬇ PNG » pour exporter un visuel net en 1920×1080 destiné à Twitter/X ou Discord, ou sur « 📋 URL » pour copier l’URL OBS épinglée au mode actif (/vs?mode=1v1 ou /vs?mode=matchup-2x2)."
        ],
        "modifies": "Les modifications mettent à jour state.vs immédiatement et se synchronisent en direct sur /vs.html dans OBS. Modifier VS Splash ne change JAMAIS les joueurs ni les scores de votre Scorebar en direct (sauf si vous cliquez sur « ▶ Envoyer vers le Scorebar en direct » en mode File)."
      },
      {
        "id": "vs-2x2",
        "icon": "🧩",
        "shortTitle": "Tableau 2×2 & changement de mode",
        "title": "Tableau Matchups 2×2 et adaptation automatique de style 1v1 ↔ 2×2",
        "badge": "STYLE STUDIO",
        "what": "Un éditeur dédié de tableau Top 8 à 4 cartes intégré au VS Style Studio, doté de presets de rounds (Ouverture Top 8, Mi-Top 8, Tableau des Finales ou 4 emplacements de bracket personnalisés), de couleurs personnalisées pour les cartes et bannières, d’un générateur aléatoire de personnages du jeu et d’un cadrage global + individuel pour les 8 portraits.",
        "purpose": "Vous permet de monter des tableaux d’affiches Top 8 prêts pour la diffusion en quelques secondes, tout en adaptant automatiquement les commandes du Style Studio entre les modes 1v1 et 2×2 et en préservant les réglages visuels propres à chaque mode.",
        "steps": [
          "Cliquez sur « 🧩 Matchups 2×2 » en haut à gauche de VS Splash. L’aperçu bascule sur le tableau 2×2 et le Style Studio ouvre automatiquement « 🧩 Tableau 2×2 » (en estompant les onglets réservés au 1v1 comme Séparateur & VS, Plaques & Drapeaux et Personnages).",
          "Cliquez sur « ✓ Appliquer le Top 8 synchronisé » (ou « ⚡ Bracket démo ») pour remplir les 4 matchs depuis votre tournoi sans perdre votre cadrage des portraits.",
          "Choisissez le preset de round (Ouverture, Mi-Top 8, Finales ou 4 emplacements personnalisés) et personnalisez les couleurs de Carte, Bordure, Winners, Losers et VS.",
          "Faites glisser n’importe lequel des 8 portraits directement sur l’aperçu (molette pour zoomer, double-clic pour réinitialiser) ou utilisez les curseurs globaux et individuels.",
          "Lorsque vous revenez sur « ⚔️ 1v1 VS », votre design 1v1 précédent, votre arrière-plan, votre cadre et votre onglet actif du Style Studio sont automatiquement restaurés intacts !"
        ],
        "modifies": "Enregistre la disposition, les couleurs et les positions des 8 portraits du tableau 2×2 dans state.vs.matchup*, et stocke des profils visuels séparés par mode dans state.vs.modeProfiles afin que l’édition de l’Arrière-plan, du Cadre ou du Design en 2×2 n’écrase jamais votre style 1v1."
      },
      {
        "id": "vs-style-studio",
        "icon": "✨",
        "shortTitle": "VS Style Studio (8 onglets)",
        "title": "VS Style Studio — Toutes les catégories visuelles expliquées",
        "badge": "STYLE STUDIO",
        "what": "Le centre de personnalisation visuelle de VS Splash, organisé en 8 onglets contextuels : Arrière-plan, Tableau 2×2, Cadre, Séparateur & VS, Plaques & Drapeaux, Personnages, En-tête & FX, et Packs.",
        "purpose": "Vous offre un contrôle millimétré sur chaque calque de vos visuels VS — des arrière-plans globaux et bandes de bord animées jusqu’à l’ordre interne des plaques joueurs et au zoom des personnages.",
        "controls": [
          {
            "name": "🖼️ Arrière-plan (Partagé 1v1 & 2×2)",
            "desc": "Mode de fond (Thème / Personnalisé / Transparent), surcharge de séparation (diagonale/verticale/chevron — 1v1), palette J1/J2/Fond/Accent et motif d’arrière-plan animé (style, vitesse, direction, opacité, échelle)."
          },
          {
            "name": "🧩 Tableau 2×2 (2×2 uniquement)",
            "desc": "Presets Top 8 à 4 matchs, 4 emplacements personnalisés, couleurs des cartes et colonnes, rayon d’arrondi, teinte de fond, options d’affichage et cadrage global + individuel des 8 portraits."
          },
          {
            "name": "✨ Cadre (Partagé 1v1 & 2×2)",
            "desc": "Style de cadre extérieur (dents arcade, coins cyber, double or, tube néon, encre manga, etc.), épaisseur, retrait, lueur, ainsi que des bandes de bord stylisées sur 4 côtés (Haut/Bas/Gauche/Droite avec double couleur J1/J2 et défilement animé)."
          },
          {
            "name": "⚡ Séparateur & VS (1v1 uniquement)",
            "desc": "Ligne de séparation centrale animée (bande X, flux de chevrons, rayures danger, rayon d’énergie, éclair, inclinaison, largeur, vitesse) + Badge/Emblème VS central (ailé, losange, hexagone, éclat comics, texte personnalisé, échelle, rotation, lueur)."
          },
          {
            "name": "🏷️ Plaques & Drapeaux (1v1 uniquement)",
            "desc": "Surface/couleurs/taille/inclinaison/alignement des plaques joueurs, ordre des éléments internes (positions du Score, de l’Avatar et du Drapeau), Studio Fond-Drapeau (fusion du drapeau pays/région dans les plaques) et modes d’affichage des drapeaux."
          },
          {
            "name": "🧑 Personnages (1v1 uniquement)",
            "desc": "Carte de cadrage 🌐 Les deux personnages (Global J1 + J2) (Zoom 50 %–260 % avec 150 % par défaut + presets, horizontal X miroir/parallèle, vertical Y, retourner les deux, réinitialiser le cadrage), mode Photo de profil du joueur, mouvement d’attente, profondeur d’ombre, import direct d’image 1v1 personnalisée et galerie pour J1/J2, plus les réglages individuels J1/J2."
          },
          {
            "name": "🏆 En-tête & FX (En-tête 1v1 · FX & Logo partagés)",
            "desc": "Studio complet d’en-tête supérieur (forme, alignement, ordre, badge de format, couleurs), animation et vitesse d’entrée, FX d’ambiance et Studio Logo d’événement (placé en bas au centre par défaut pour ne jamais gêner les plaques joueurs)."
          },
          {
            "name": "📦 Packs & Packs personnalisés (240+ jeux + Local)",
            "desc": "Téléchargez les packs officiels StreamHelperAssets hors ligne, importez des PNG personnalisés à l’unité (pour remplacer un rendu officiel ou ajouter des combattants), importez en masse des dossiers entiers d’images avec noms modifiables et créez des Packs personnalisés locaux réutilisables dans VS Splash 1v1, Matchups 2×2, Résultats et Scorebar."
          }
        ],
        "tips": [
          "Les images 1v1 personnalisées importées dans Personnages (J1 / J2) sont enregistrées dans data/assets/_vs_custom/ et conservées lorsque vous changez de design VS — cliquez sur ✕ à tout moment pour revenir au rendu de personnage du jeu actif.",
          "Les Packs personnalisés fonctionnent 100 % hors ligne dans VS Splash, Matchups 2×2, Résultats et Scorebar sans toucher à StreamHelperAssets ni nécessiter de connexion Internet."
        ]
      },
      {
        "id": "vs-career-history",
        "icon": "🏅",
        "shortTitle": "Palmarès & Historique des matchs",
        "title": "VS Splash 1v1 — Palmarès (Career Results) et Historique des matchs du tournoi",
        "badge": "START.GG PRO · OPTIONNEL",
        "what": "Deux modules optionnels indépendants dans VS Splash 1v1 (tous deux DÉSACTIVÉS par défaut afin que l’écran reste épuré tant que vous ne les activez pas) : 🏅 Palmarès (classements de tournois historiques avec médailles Or/Argent/Bronze et véritables logos d’événements) et 📋 Historique des matchs du tournoi en cours (sets récents V/D, scores, adversaires et rounds de bracket).",
        "purpose": "Apporte instantanément de la narration broadcast pour le Top 8 et les matchs vedettes en récupérant les profils vérifiés Start.gg par véritable Player ID (avec mise en cache et liaison manuelle de secours), tout en s’adaptant proprement à votre design VS actif.",
        "steps": [
          "Ouvrez VS Splash → Style Studio → « 🏅 Palmarès & Historique » (disponible en mode 1v1).",
          "Activez indépendamment « 🏅 Afficher le Palmarès » et/ou « 📋 Afficher l’Historique des matchs du tournoi ».",
          "Cliquez sur « 🔄 Synchroniser les deux joueurs » pour récupérer les résultats Start.gg vérifiés et les logos d’événements (ou sélectionnez/liez manuellement un profil de joueur par URL Start.gg ou Player ID, ou ajoutez des lignes de palmarès à la main).",
          "Personnalisez le nombre d’éléments visibles, le tri (Meilleurs classements ou Plus récents), les couleurs, la police et l’arrondi, ou faites glisser/repositionnez librement les deux panneaux en X et Y (le bouton Réinitialiser rétablit la position propre par défaut).",
          "Pour un écran comparatif dédié en plein écran, passez VS Splash sur « 📜 Historique » (ou ouvrez /vs.html?mode=history directement dans OBS) : colonnes J1/J2 en miroir avec votre Scorebar active en haut ou un en-tête VS minimaliste, 4 styles visuels et mode transparent (0 %)."
        ],
        "tips": [
          "Les sets incomplets ne sont jamais affichés comme résultats V/D terminés, et les logos d’événements sont mis en cache localement pour éviter toute erreur CORS dans OBS et lors des exports PNG.",
          "Utilisez la barre repliable « 🎞️ Mode Présentation / Carrousel » juste sous l’aperçu VS pour faire tourner /vs.html automatiquement dans OBS entre 1v1 VS, Historique (attente fin de défilement), Matchups 2×2 et Team Battle."
        ]
      },
      {
        "id": "vs-team-battle",
        "icon": "🛡️",
        "shortTitle": "Mode Team Battle",
        "title": "Mode Team Battle dans VS Splash — Guide complet étape par étape",
        "badge": "3e MODE VS · PARTAGÉ",
        "what": "Le 3e mode natif de VS Splash (aux côtés de ⚔️ 1v1 VS et 🧩 Matchups 2×2), qui partage un jeu de données Team Battle en direct unique avec Scorebars. Il génère des visuels plein écran 1920×1080 selon deux sous-vues : 📋 Vue d’ensemble (compositions complètes, drapeaux/logos et score collectif) et ⚔️ Match actif (le match FT 1v1 en cours habillé de l’en-tête Team Battle).",
        "purpose": "Vous permet d’animer facilement des affrontements Équipe d’Espagne contre Équipe de France, Andalousie contre Estrémadure ou Crew/Club Battles sans jamais confondre le score collectif d’équipe avec le score du set FT individuel, tout en adaptant les 48 designs VS existants ou 6 styles Team Battle dédiés.",
        "steps": [
          "Cliquez sur « 🛡️ Team Battle » dans la barre de modes en haut à gauche de VS Splash. Basculez juste à côté entre « 📋 Vue d’ensemble » (compositions complètes) et « ⚔️ Match actif » (focus 1v1 en cours).",
          "Utilisez « 🛡️ Équipes » pour définir les noms d’équipe, abréviations, types (National/Régional/Club/Crew), drapeaux Pays/Région, logos personnalisés, couleurs et compositions illimitées ou asymétriques (en ajoutant les joueurs manuellement ou directement depuis votre Base de joueurs).",
          "Utilisez « ⚔ Score » pendant le direct : cliquez sur les grands boutons colorés +1 / −1 juste à côté du score de chaque équipe pour ajouter ou retirer des points d’équipe en 1 clic (met à jour VS Splash et Scorebar dans OBS en temps réel !).",
          "Une erreur ? Cliquez simplement sur −1 à côté du score d’équipe, ou ouvrez « 📜 Historique » pour corriger ou supprimer proprement n’importe quelle entrée de match.",
          "Cliquez directement sur N’IMPORTE QUEL élément de l’aperçu VS (En-tête, Équipe A, Équipe B, Score collectif, Cartes de composition, Centre VS, Arrière-plan) ou utilisez les puces rapides sous l’aperçu pour le sélectionner et accéder aussitôt à son éditeur.",
          "Dans « 🎨 Design & Couleurs », cliquez sur N’IMPORTE LEQUEL des 48 designs VS dans la barre latérale droite pour l’adapter automatiquement au Team Battle, ajustez chaque couleur, forme, bordure, motif ou style de carte et observez OBS se mettre à jour en temps réel !"
        ],
        "controls": [
          {
            "name": "⚔ Score (Tableau de score d’équipe direct)",
            "desc": "Grands boutons directs +1 / −1 juste à côté du score de chaque équipe (mise à jour OBS en direct en 1 clic !), sélecteur de joueur actif sur 1 ligne avec bouton ⏭ Suivant, plus une ligne FT individuelle compacte en option pour le mode Match actif."
          },
          {
            "name": "🛡️ Équipes & Compositions",
            "desc": "Titre et règles de la compétition (Score cible, FT par défaut, Pts/Victoire), identité Équipe A et Équipe B, sélecteur de drapeaux mondiaux/régionaux, import de logo personnalisé, couleurs principale/secondaire, ajout/édition/réorganisation/remplacement/suppression de joueurs + sélecteur Base de joueurs."
          },
          {
            "name": "📜 Historique & Correction",
            "desc": "Journal automatique de chaque point attribué avec ✏️ Corriger (recalcule le score collectif sans aucun doublon) et suppression en 2 clics."
          },
          {
            "name": "🎨 Design & Couleurs (5 sous-studios)",
            "desc": "🎨 Thèmes & synchronisation des 48 designs VS · 🏳️ Arrière-plan animé aux drapeaux d’équipe (5 dispositions, fondu entrant/sortant/les deux, drapeaux/logos/images personnalisées indépendants pour Équipe A et B) · 📐 Échelle réelle des cartes, géométrie et glisser-déposer direct sur l’aperçu · 🔤 Typographie globale et par élément avec polices PC personnalisées (import .TTF/.OTF + détection des polices système locales) · 🔥 FX Match Point et Presets Team Battle isolés."
          },
          {
            "name": "📸 Export PNG 1:1 exact & OBS en temps réel",
            "desc": "Chaque modification se synchronise EN DIRECT vers OBS en temps réel (aucun bouton Publier), et un clic sur ⬇ Exporter PNG exporte la composition Team Battle exacte en 1920×1080."
          }
        ],
        "modifies": "État Team Battle partagé (data/team-battle.json) + overlays OBS Scorebar et VS Splash en direct et en temps réel.",
        "warnings": [
          "Grands boutons colorés +1 / −1 = Score d’équipe (collectif). Dans Scorebars, les boutons J1 / J2 normaux juste en dessous = Score du set FT individuel !",
          "Tout se synchronise en direct et en temps réel entre Scorebars, Contrôle du Round, VS Splash et OBS, sans aucun bouton Publier."
        ]
      }
    ]
  },
  {
    "id": "brackets",
    "icon": "🌿",
    "shortTitle": "Brackets",
    "badge": "ONGLET 3 · BRACKET, POOLS, CLASSEMENT & INSCRITS",
    "title": "Brackets — Guide élimination, Pools Round Robin, Classement & Inscrits",
    "summary": "Maîtrisez les structures compétitives (élimination Top 8/16/32, Pools Round Robin en phase de poules, Classement et liste illimitée des Inscrits), travaillez en toute sécurité avec les modes OBS 🛡️ Brouillon vs ⚡ Direct, et personnalisez le rendu dans Brackets Style Studio.",
    "topics": [
      {
        "id": "bk-concepts",
        "icon": "🧭",
        "shortTitle": "Concepts & Brouillon/Direct",
        "title": "Concepts clés : vues, TBD, progressions & mode 🛡️ Brouillon vs ⚡ Direct",
        "diagram": "bracketsFlowDiagram",
        "what": "Brackets alimente /brackets (1920×1080) avec 4 vues de diffusion distinctes : 🏆 Bracket (élimination Top 8 / 16 / 32), 📊 Pools (aperçu de toutes les poules + vue focalisée sur une poule unique), 📋 Classement (tableau Top 8–64) et 👥 Inscrits (liste complète et illimitée des participants).",
        "purpose": "Distingue les véritables formats de tournoi au lieu de tout forcer dans un seul arbre, et vous laisse décider si vos clics d’aperçu restent privés (🛡️ Brouillon) ou mettent à jour OBS instantanément (⚡ Direct).",
        "controls": [
          {
            "name": "Sélecteur 🛡️ Brouillon vs ⚡ Direct",
            "desc": "Mode Brouillon (façon mode Studio d’OBS) : prévisualisez les vues, coupes et pools localement sans toucher au flux OBS en direct jusqu’à ce que vous cliquiez sur « 🚀 Envoyer [Vue] vers OBS » (ou « ↺ Direct » pour revenir). Mode Direct : chaque clic met à jour OBS immédiatement."
          },
          {
            "name": "● Auto 15s (synchronisation temps réel)",
            "desc": "Cliquez sur la pastille discrète « ● Auto 15s / ○ Auto OFF » dans la barre de synchronisation supérieure pour actualiser automatiquement dans OBS les scores des matchs terminés ET les nouveaux inscrits toutes les 15 s, sans scintillement et avec protection de diffusion multi-tournois."
          },
          {
            "name": "🎮 Synchro jeu 4 voies & badge",
            "desc": "Choisissez un jeu dans Brackets (ou laissez la synchro auto du jeu du tournoi le détecter) pour maintenir synchronisés le badge du bandeau Brackets ainsi que les packs de personnages de Scorebar, VS Splash et Résultats sur les 4 overlays."
          },
          {
            "name": "↻ Tout synchroniser (toutes les vues)",
            "desc": "Actualise simultanément les 4 vues (Bracket + Pools + Classement + Inscrits) dans OBS à partir des données synchronisées (ou Démo) sans changer la vue active — idéal si vous utilisez des scènes OBS séparées avec des URL ?mode=...."
          },
          {
            "name": "TBD & progressions",
            "desc": "« TBD » signifie que le match précédent n’est pas encore terminé. Les brackets qualificatifs sans Grand Finals (comme Top 16 → Top 8) affichent des badges de progression exacts (ex. → TOP8 TEKKEN) au lieu d’une fausse couronne de champion."
          }
        ],
        "warnings": [
          "La taille visuelle du Bracket (Top 8, Top 16 ou Top 32) ne limite JAMAIS le nombre total d’inscrits de votre tournoi : un événement de 256 joueurs affiche les 256 participants dans la liste des Inscrits, tous les groupes dans Pools, et le Top 32/16/8 dans Bracket."
        ]
      },
      {
        "id": "bk-bracket-view",
        "icon": "🏆",
        "shortTitle": "Bracket (Top 8/16/32)",
        "title": "Bracket à élimination (Top 8 / Top 16 / Top 32 · Winners & Losers)",
        "what": "Affichage de bracket à simple ou double élimination avec Winners toujours en haut, Losers en dessous, Grand Finals (et Reset GF optionnel), badges vérifiés d’origine de pool (ex. P6·#1) et exclusion automatique des brackets Redemption et annexes.",
        "purpose": "Présente clairement la progression du tournoi en 1920×1080 sans défilement, en s’adaptant automatiquement aux coupes réellement présentes dans votre tournoi (en grisant les coupes indisponibles, comme le Top 32 sur un tournoi de 12 joueurs).",
        "steps": [
          "Sélectionnez Top 8, Top 16 ou Top 32 dans la barre contextuelle.",
          "Filtrez sur Les deux, ▲ Winners ou ▼ Losers lorsque vous souhaitez mettre davantage en valeur une moitié du bracket.",
          "Activez ou désactivez « Origine pool » pour afficher ou masquer les pastilles de provenance vérifiées reliant chaque joueur à sa poule Round Robin ou à élimination.",
          "Pour les retouches manuelles ou les tournois hors ligne, modifiez n’importe lequel des 11 matchs du Top 8 dans l’onglet opérationnel « 🏆 Slots Top 8 » (avec la case Verrouiller pour protéger vos modifications manuelles lors d’une resynchronisation)."
        ],
        "modifies": "Met à jour state.brackets.bracketCut, bracketSide, showOrigin, bracketTree et state.top8.sourceSlots (publié vers OBS uniquement sur Envoyer/Appliquer en Mode Brouillon, ou immédiatement en Mode Direct)."
      },
      {
        "id": "bk-pools-tree",
        "icon": "📊",
        "shortTitle": "Pools & Poule unique / Arbre",
        "title": "Pools (Round Robin & Élimination) + Poule unique / Arbre de poule",
        "what": "Une vue Pools (phase de poules) unifiée avec deux sous-modes : « 📊 Toutes les pools » (grille multi-poules paginée respectant les effectifs réels variés de 4, 5, 6 ou 8+ joueurs) et « 🔍 Poule unique » (s’adapte automatiquement au format réel : Classement Round Robin + calendrier des matchs OU Arbre de poule à élimination).",
        "purpose": "Les pools Round Robin ne sont JAMAIS travesties en faux brackets Winners/Losers : Poule unique affiche un tableau de classement (40 % : V-D, ±G, qualification vérifiée) à côté du calendrier des matchs tour par tour (60 %). Lorsqu’une poule est à simple ou double élimination, Poule unique affiche son véritable Arbre de bracket de poule.",
        "steps": [
          "Cliquez sur « 📊 Pools » dans la barre d’outils de Brackets.",
          "Dans « 📊 Toutes les pools », utilisez ◀ / ▶ pour parcourir les groupes (ajustez Pools/Page dans Style Studio → Branding & Affichage ou dans l’éditeur Pools).",
          "Cliquez sur « 🔍 Poule unique » et choisissez une poule dans le menu déroulant (ou cliquez directement sur une carte de poule dans l’aperçu) pour consulter tous ses matchs Round Robin ou son Arbre de poule à élimination.",
          "Les modifications manuelles sont accessibles dans les onglets opérationnels « 📊 Pools » et « 📋 Arbre & Classement » ci-dessous."
        ]
      },
      {
        "id": "bk-standings-roster",
        "icon": "👥",
        "shortTitle": "Classement & Inscrits",
        "title": "Tableau de Classement (Top 8–64) & Liste illimitée des Inscrits",
        "what": "Deux vues distinctes : 📋 Classement établit le classement compétitif jusqu’au Top 64 avec badges automatiques PROVISOIRE vs FINAL OFFICIEL, tandis que 👥 Inscrits affiche TOUS les participants inscrits (16, 64, 128, 256+) sans aucune limite.",
        "purpose": "Classement suit le rang des joueurs en direct pendant et après les pools et les finales ; Inscrits vous permet de présenter la liste complète des joueurs pendant le pré-show ou les interludes avec un défilement automatique fluide accéléré par GPU.",
        "controls": [
          {
            "name": "Coupe & mise en page du Classement",
            "desc": "Choisissez Top 8 / 16 / 32 / 64 et basculez entre 📄 Pages diffusion (16/page avec ◀/▶) ou 📜 Défilement fluide."
          },
          {
            "name": "Contrôles de la liste des Inscrits",
            "desc": "Colonnes (Auto ou 2–6), Tri (Seed, A–Z, Pool, Rang), Mode défilement (Auto / Défilement / Statique), ⏸ Pause, curseurs de vitesse et de pause début/fin, filtres Pool/Statut/Recherche et URL dédiée /brackets?mode=entrants."
          }
        ]
      },
      {
        "id": "bk-demo-tools",
        "icon": "🧰",
        "shortTitle": "Démo & Outils barre",
        "title": "Mode Démo & outils complémentaires (Logo, Intro, PNG, URL, Réinit., Épingler)",
        "what": "Générateur de données de test intégré accompagné d’utilitaires de diffusion rapide situés à droite de la barre d’aperçu de Brackets.",
        "controls": [
          {
            "name": "⚡ Démo",
            "desc": "Charge les données d’un tournoi fictif de 64 joueurs (Bracket, Pools, Classement, Inscrits) pour tester vos styles sereinement sans événement en direct. Toujours identifié par un badge DÉMO ; pour revenir à votre vrai tournoi, cliquez sur Synchroniser les données + Appliquer/Envoyer ou Effacer le tournoi."
          },
          {
            "name": "🏷️ Logo",
            "desc": "Ouvre Event Logo Studio pour synchroniser automatiquement le logo du tournoi, choisir dans la galerie de branding enregistrée, importer un PNG ou ajuster l’échelle du logo (vous pouvez aussi cliquer directement sur le logo dans l’aperçu !)."
          },
          {
            "name": "🎬 Intro",
            "desc": "Rejoue la chorégraphie d’entrée broadcast à la fois sur l’aperçu et dans OBS en direct."
          },
          {
            "name": "⬇ PNG",
            "desc": "Génère et télécharge un PNG 1920×1080 au pixel près de la vue actuellement affichée dans l’aperçu."
          },
          {
            "name": "📋 URL",
            "desc": "Copie l’URL de Source navigateur OBS verrouillée sur le mode actif (ex. /brackets?mode=pools-groups)."
          },
          {
            "name": "↺ (Réinitialiser le style Brackets)",
            "desc": "Réinitialise UNIQUEMENT les surcharges de style visuel et de couleurs aux valeurs par défaut du design actif — n’efface jamais les joueurs, pools ni scores."
          },
          {
            "name": "📌 Épingler",
            "desc": "Maintient le moniteur d’aperçu 16:9 épinglé en haut pendant que vous faites défiler les réglages de l’inspecteur."
          }
        ]
      },
      {
        "id": "bk-carousel",
        "icon": "🎬",
        "shortTitle": "Carrousel présentation",
        "title": "Mode présentation / Carrousel autonome Brackets (Playlist)",
        "badge": "INTERLUDE · OBS AUTONOME",
        "diagram": "bracketsCarouselDiagram",
        "what": "Une playlist de présentation autonome en boucle exécutée directement dans /brackets (même lorsque l’onglet du panneau de contrôle est fermé !) qui alterne avec fluidité entre les vues Inscrits, Pools, Classement et Bracket pendant le pré-show et les interludes.",
        "purpose": "Garde vos scènes d’interlude vivantes et informatives sans aucun clic manuel, en ignorant automatiquement les vues vides et en attendant la fin des longues listes à défilement GPU avant de passer à la suite.",
        "steps": [
          "Dans l’espace de travail Brackets, dépliez la barre compacte « 🎬 Mode présentation / Carrousel » sous l’aperçu (disponible en Mode Simple et en Mode Complet).",
          "Choisissez un preset en 1 clic (Pré-show, Phase de groupes ou Phase finale) OU composez votre propre playlist ordonnée avec « + Ajouter une diapositive », les boutons de réorganisation ↑/↓, les cases d’activation et la durée par diapositive (4–120 s).",
          "Pour les diapositives Inscrits et Classement, laissez « Attendre fin du défilement » coché afin que les longues listes terminent proprement leur défilement (avec délai de sécurité automatique) ; si la liste tient à l’écran, la durée fixe s’applique.",
          "Pour les diapositives Pools, choisissez le mode Pools : Poule actuelle, Toutes les pools (fait défiler poule par poule selon sa propre durée Sec/Poule) ou Pools sélectionnées (activez les pastilles de poules souhaitées !).",
          "Activez la playlist (respecte le Mode Brouillon vs Direct — appliquez vers OBS dès que vous êtes prêt) et utilisez les boutons de transport en direct (Lecture/Pause, Préc., Suiv. ou ▶ Aller à la diapositive) directement depuis le panneau OU depuis l’OBS Live Dock compact (/dock.html) !"
        ],
        "tips": [
          "L’Auto-Sync en arrière-plan toutes les 15 secondes met à jour en direct les résultats des matchs et les nouveaux inscrits en toute transparence, SANS réinitialiser le minuteur de la diapositive active ni interrompre les transitions.",
          "Si vous disposez d’une Source navigateur OBS dédiée verrouillée sur /brackets?mode=entrants ou ?mode=pools-groups, elle respecte ?mode= et ignore le carrousel sauf si vous ajoutez explicitement &carousel=1."
        ]
      },
      {
        "id": "bk-style-studio",
        "icon": "✨",
        "shortTitle": "Brackets Style Studio",
        "title": "Brackets Style Studio — Personnalisation visuelle unifiée (17 designs)",
        "badge": "STYLE STUDIO",
        "what": "Regroupe tous les réglages visuels de Brackets dans un unique onglet « ✨ Style Studio » articulé autour de 4 sous-catégories ciblées (Couleurs & Surface, Polices & Mise en page, Motifs & FX, Branding & Affichage), clairement séparé des éditeurs de données opérationnelles (Slots Top 8, Pools, Arbre & Classement, Liste des inscrits).",
        "purpose": "Vous permet de rethémer de façon cohérente Brackets, Pools, Classement et Inscrits sur l’ensemble des 17 designs intégrés (CPT, EVO, TWT, EWC, Glass, SF6, Smash, etc.) avec une lisibilité broadcast calibrée (100 % = ancien 130 %, curseur 76 %–180 %) et l’Auto-Fit universel pour les noms longs.",
        "controls": [
          {
            "name": "🎨 Couleurs & Surface",
            "desc": "Mode d’arrière-plan (Thème / Personnalisé / Transparent), couleurs de dégradé, activation de la surcharge complète de palette (Fond des cartes, Bordure des cartes, Texte principal, Mise en avant gagnant, Lignes de connexion, Accent)."
          },
          {
            "name": "🔤 Polices & Mise en page",
            "desc": "Police d’affichage, police de corps, échelle calibrée de taille du texte (76 %–180 % avec 100 % net par défaut pour la diffusion + polices personnalisées du PC), style d’en-tête, découpe des cellules de match, style et épaisseur des connecteurs, et rayon d’arrondi des cartes."
          },
          {
            "name": "✨ Motifs & FX",
            "desc": "Motif d’arrière-plan animé (Thème / Symboles / Grille / Trame / Diagonales / Hexagones / Aucun), direction, vitesse, opacité, échelle et chorégraphie d’entrée."
          },
          {
            "name": "🏷️ Branding & Affichage",
            "desc": "Titre, sous-titre, badge de mode, bandeau de pied de page (ticker), sélecteur Event Logo Studio, options Afficher/Masquer (Drapeaux, codes ISO, Seeds, Sponsors, Logo, Bandeau, Reset GF) et Pools par page."
          }
        ]
      }
    ]
  },
  {
    "id": "results",
    "icon": "🏅",
    "shortTitle": "Résultats",
    "badge": "ONGLET 4 · VISUELS TOP 8 / TOP 12",
    "title": "Résultats — Guide Top 8, Top 4, Podium & visuels réseaux sociaux",
    "summary": "Créez des visuels de qualité broadcast pour Top 8 / Top 12 / Top 4 / Podium ET mise en avant Vainqueur 1 joueur dans 4 formats natifs — 16:9 (OBS), 4:5 (Instagram/X), 1:1 (Carré) et 9:16 (Stories/TikTok/Shorts) — à travers 38 designs et 13 mises en page, avec recadrage direct des portraits à la souris, Results Style Studio et synchro des classements Start.gg/Challonge.",
    "topics": [
      {
        "id": "res-designs-layouts",
        "icon": "🖼️",
        "shortTitle": "Designs, Vainqueur 1J & Formats",
        "title": "38 designs, 13 mises en page (dont Vainqueur 1J) & 4 formats flexibles",
        "diagram": "resultsFormatsDiagram",
        "what": "Une bibliothèque de 38 modèles de Résultats reposant sur 13 véritables moteurs de mise en page — dont le mode dédié 👑 Vainqueur 1 joueur (avec compositions Hero Split, Poster centré et Carte vectorielle encadrée) — ainsi que le basculement instantané 16:9 (1920×1080), 4:5 (1080×1350), 1:1 (1080×1080) et 9:16 (1080×1920), plus la bande Top 12 optionnelle (9e × 4).",
        "purpose": "Génère votre écran de célébration OBS en direct (16:9 sur /top8), vos affiches pour les fils sociaux (4:5 et 1:1), vos Stories/Shorts verticaux (9:16) et vos cartes individuelles de Champion ou du Top 8 à partir exactement de la même liste de joueurs.",
        "tips": [
          "Cliquez sur « 👑 Vainqueur 1J » dans la barre supérieure (ou choisissez un design sous le filtre 👑 Vainqueur 1J) pour mettre la 1re place à l’honneur — ou changez « Joueur mis en avant » (1er–8e) pour exporter une série complète de cartes sociales individuelles du Top 8 !",
          "Vous pouvez aussi importer une image personnalisée du vainqueur (ex. le joueur brandissant le trophée) dans le panneau Mise en avant Vainqueur, ou utiliser ?aspect=9:16 sur une seconde Source navigateur OBS."
        ]
      },
      {
        "id": "res-preview-framing",
        "icon": "🎯",
        "shortTitle": "Aperçu & Recadrage direct",
        "title": "Aperçu en direct & recadrage direct des portraits de personnages",
        "what": "Un moniteur d’aperçu interactif (results.html?preview=1) où vous pouvez déplacer à la souris N’IMPORTE LEQUEL des 8 ou 12 portraits de personnages, zoomer à la molette, sauter aux places 1re–8e et exporter des PNG haute résolution.",
        "steps": [
          "Choisissez 🖥 16:9 (diffusion OBS) ou 📱 4:5 (affiche Twitter/Instagram) dans la barre d’outils en haut à droite.",
          "Faites glisser n’importe quel portrait directement dans l’aperçu pour centrer le visage du personnage (molette pour zoomer).",
          "Utilisez « 🎛 Recadrage global des images (les 8 joueurs ensemble) » dans l’onglet Joueurs pour décaler ou zoomer tous les rendus simultanément, puis affinez chaque carte individuellement via 🎯.",
          "Cliquez sur « 🎬 Intro » pour prévisualiser les animations d’apparition échelonnées ou sur « ⬇ PNG » pour télécharger le visuel final."
        ],
        "modifies": "Met à jour state.results en direct dans /top8. La resynchronisation du classement du tournoi n’efface JAMAIS votre recadrage manuel des portraits (charZoom, charX, charY, charFlip) ni les formes individuelles des cartes !"
      },
      {
        "id": "res-style-studio",
        "icon": "✨",
        "shortTitle": "Results Style Studio",
        "title": "Results Style Studio — Centre visuel unifié",
        "badge": "STYLE STUDIO",
        "what": "Organise toute la personnalisation visuelle de Résultats dans « ✨ Style Studio » avec 4 sous-catégories claires (Mise en page & Infos, Formes & Couleurs, FX & Motifs, En-tête & Pack), nettement séparées de l’éditeur de données « 🏅 Joueurs (Top 8/12) ».",
        "controls": [
          {
            "name": "📐 Mise en page & Infos",
            "desc": "Alignement des infos joueur, position verticale, voile de lisibilité (scrim), échelle, décalages X/Y, position/échelle du badge de rang (1er–8e), espacement des cartes et fenêtre de personnage (Ajustement, Focus Y, largeur de bande, fondu de bord + presets 1 clic Gros plan / Corps entier / Large à gauche)."
          },
          {
            "name": "🎨 Formes & Couleurs",
            "desc": "Surcharge de mise en page (les 12 moteurs), forme globale des cartes et style/FX/épaisseur/découpe/couleur des bordures, police d’affichage, modes Drapeau & Avatar, mode d’arrière-plan (Thème/Personnalisé/Transparent), couleurs Accent & Or Champion, Zoom/Y global et options de visibilité (Couronne, Sponsor, Nom du personnage, @Handles, Seed, Inscrits)."
          },
          {
            "name": "✨ FX & Motifs",
            "desc": "Animation d’entrée échelonnée, vitesse, délai d’échelonnement (ms), FX d’ambiance, mouvement au repos des cartes et motif d’arrière-plan animé (type, direction, vitesse, opacité, échelle)."
          },
          {
            "name": "🏷️ En-tête & Pack",
            "desc": "Titre de l’événement, sous-titre, nombre d’inscrits, date/pied de page, sélecteur Event Logo Studio et sélecteur de jeu et de pack de rendus de personnages."
          }
        ]
      },
      {
        "id": "res-players",
        "icon": "🏅",
        "shortTitle": "Joueurs & Synchro classement",
        "title": "Gestion des joueurs, cartes individuelles & classements Start.gg / Challonge",
        "what": "Permet l’édition manuelle du Top 8 / Top 9 / Top 12 ainsi que l’importation en 1 clic depuis le classement synchronisé en Couche 1 (Start.gg / Challonge / Parry.gg) — incluant les équipes multi-personnages (2v2 / 3v3 comme KOF, DBFZ, UMvC3) par carte et les arrière-plans de carte Drapeau pays / mème individuels.",
        "steps": [
          "Pour les tournois synchronisés : cliquez sur « ✓ Appliquer le classement » (barre supérieure) ou « 🔄 Synchroniser » — le badge indique PROVISOIRE pendant le tournoi ou FINAL une fois terminé.",
          "Activez « Afficher Top 12 (9e × 4) » si vous souhaitez inclure les 4 joueurs ex æquo à la 9e place (avec prise en charge complète du glisser-déposer, du zoom, du fond drapeau et des boîtes multi-personnages sans coupure !).",
          "Modifiez pour chaque joueur le Sponsor, le Nom, les drapeaux Pays/Région/Pirate-Mème, le Personnage, le @Handle ou importez une photo personnalisée.",
          "Cliquez sur 🎯 sur n’importe quelle ligne de joueur pour ouvrir : (1) les emplacements d’équipe multi-personnages (ajoutez 2, 3+ combattants indépendants, importez des PNG personnalisés, réordonnez, choisissez la mise en page Mini-boîte ou Divisée — plus besoin de fusionner vos PNG à l’avance !), (2) le fond de carte Drapeau pays / mème pour cette carte avec opacité indépendante et bouton marche/arrêt, et (3) le recadrage individuel (Zoom, X, Y, Miroir) et la surcharge de forme de carte !"
        ],
        "tips": [
          "Appliquer le classement dans Résultats n’écrase JAMAIS vos overlays Brackets ou Scorebar — chaque espace de travail reste isolé en toute sécurité.",
          "Si l’alternance Drapeau ↔ Logo d’équipe est activée, Résultats l’applique proprement sur le petit badge drapeau de chaque carte tout en conservant TOUJOURS votre grand fond décoratif Drapeau pays/mème !"
        ]
      }
    ]
  },
  {
    "id": "tournaments",
    "icon": "🏆",
    "shortTitle": "Tournois",
    "badge": "ONGLET 5 · START.GG, CHALLONGE, PARRY.GG & FLUX TO",
    "title": "Tournois — Start.gg, Challonge, Parry.gg, Synchro des données & flux en direct",
    "summary": "Connectez Start.gg, Challonge, Parry.gg ou la Démo hors ligne en 1 clic, synchronisez automatiquement le jeu détecté sur les 4 overlays, suivez le flux TO en 4 étapes, comprenez la sécurité Couche 1 (Synchro) vs Direct OBS, gérez la file de stream avec ⏮ Préc. / ⏭ Suiv., suivez le Seeding et exportez l’Historique des matchs.",
    "topics": [
      {
        "id": "trn-sync-data",
        "icon": "🔄",
        "shortTitle": "Synchro (Couche 1 vs OBS)",
        "title": "Architecture de synchronisation : pourquoi la synchro n’écrase JAMAIS OBS automatiquement",
        "badge": "CONCEPT CRITIQUE",
        "diagram": "layer1VsLayer2",
        "what": "Un pipeline de données unifié à deux couches : cliquer sur « 🔄 Synchroniser » (ou connecter un tournoi) télécharge les inscrits, seeds, pools, arbres de poules, brackets Top 8/16/32, classements, sets et file de stream dans la Couche 1 (data/tournament-sync.json) sans toucher au flux OBS en direct (Couche 2 : data/state.json).",
        "purpose": "Vous donne une sérénité totale pour actualiser les données du tournoi en plein stream, consulter les prochains sets ou vérifier l’avancée du bracket sans jamais surprendre les spectateurs par un changement d’overlay involontaire.",
        "steps": [
          "Étape 1 (Importer) : connectez Start.gg, Challonge ou Démo — la connexion récupère et synchronise automatiquement toutes les données du tournoi dans la Couche 1.",
          "Étape 2 (Préparer les overlays OBS) : cliquez une fois sur « 🚀 Charger dans les overlays » (« Appliquer à OBS » dans la barre supérieure) pour remplir le titre, le logo officiel, Brackets, Résultats et À suivre (VS Splash) tout en conservant 100 % de vos styles visuels.",
          "Étape 3 (Gérer les matchs en direct) : chargez les sets du stream depuis Tournois ou depuis le tiroir visuel Matchs synchronisés intégré à Scorebars et VS Splash.",
          "Étape 4 (Changer / Clôturer l’événement) : cliquez sur « 🧹 Effacer le tournoi » → « Nettoyer complètement le tournoi (Recommandé) » pour purger les anciennes données et caches sans aucun résidu tout en conservant tous vos designs visuels."
        ],
        "tips": [
          "La barre de synchronisation supérieure affiche le fournisseur (START.GG / CHALLONGE / PARRY.GG / DÉMO), l’heure de dernière synchro, le nombre d’inscrits/sets/pools/classements ainsi que les formats détectés (ex. Top 8/16 · 8 Pools).",
          "La synchro auto du jeu (#chk-trn-autogame, activée par défaut) détecte automatiquement le jeu du tournoi et synchronise les packs de personnages et badges de jeu sur Scorebars, VS Splash, Résultats et Brackets tout en gardant tous vos designs visuels intacts !",
          "Activer « Auto-Sync (15s) » maintient la Couche 1 à jour ET envoie discrètement les nouveaux résultats de matchs et nouveaux inscrits vers l’overlay Brackets en direct dans OBS tant que le même tournoi est lié."
        ]
      },
      {
        "id": "trn-startgg",
        "icon": "🟣",
        "shortTitle": "Configuration Start.gg",
        "title": "Intégration Start.gg, choix de l’événement & confidentialité du jeton",
        "what": "Intégration GraphQL directe avec Start.gg prenant en charge tous les inscrits paginés (sans plafond à 64 joueurs), la détection multi-phases (Pools Round Robin → Top 16 → Top 8), l’exclusion des brackets Redemption, la file de stream, la mise en cache du logo officiel de l’événement et le report des scores.",
        "steps": [
          "Générez un jeton API personnel gratuit dans Start.gg → Developer Settings (ne montrez jamais votre jeton en stream !).",
          "Dans Tournois → 🟣 Start.gg, collez l’URL ou le slug de votre tournoi (ex. https://www.start.gg/tournament/your-event/event/tekken-8) puis collez votre jeton API.",
          "Par défaut, « Enregistrer le jeton sur le PC » est DÉCOCHÉ (conservé uniquement en RAM pour cette session, jamais écrit sur disque). Ne cochez cette option que sur votre propre PC de diffusion de confiance.",
          "Cliquez sur « 🔌 Connecter & Importer ». Si le tournoi comporte plusieurs jeux/événements, utilisez le menu déroulant Événement pour basculer — tous les sets, pools, brackets, classements et inscrits se resynchronisent automatiquement.",
          "Activez éventuellement « Auto-Sync (15s) » pour rafraîchir la Couche 1 en arrière-plan toutes les 15 secondes (toujours sans jamais écraser OBS automatiquement !)."
        ],
        "warnings": [
          "Si Start.gg renvoie une erreur d’authentification (401/403), régénérez votre jeton et vérifiez que vous disposez des droits d’administration/report si vous souhaitez utiliser « 📤 Reporter le résultat ». La lecture des brackets publics fonctionne avec n’importe quel jeton personnel Start.gg."
        ]
      },
      {
        "id": "trn-challonge",
        "icon": "🟠",
        "shortTitle": "Configuration Challonge",
        "title": "Intégration Challonge (phase unique & phase de groupes / Pools)",
        "what": "Intégration REST unifiée avec Challonge produisant exactement le même schéma Couche 1 que Start.gg : brackets Top 8/16/32, Pools de phase de groupes + arbres de poules, classements provisoires/finaux en direct, liste complète des inscrits et report de scores.",
        "steps": [
          "Basculez l’onglet fournisseur sur « 🟠 Challonge ».",
          "Collez l’URL ou le slug du tournoi (pour les événements d’organisation ou sous-domaine, utilisez le format sous-domaine-slug ou collez l’URL complète) et saisissez votre clé API Challonge.",
          "Cliquez sur « 🔌 Connecter & Importer » : une seule synchronisation unifiée alimente Sets, Brackets, Pools (en format deux phases), Classement et Inscrits.",
          "Utilisez « 🚀 Charger dans les overlays » pour alimenter vos overlays OBS tout en préservant l’intégralité de vos styles visuels."
        ]
      },
      {
        "id": "trn-parrygg",
        "icon": "🟢",
        "shortTitle": "Configuration Parry.gg",
        "title": "Intégration Parry.gg (gRPC-Web · Unification complète Couche 1)",
        "badge": "NOUVEAU · FOURNISSEUR UNIFIÉ",
        "what": "Intégration gRPC-Web native avec Parry.gg entièrement unifiée avec Start.gg et Challonge : récupère les événements, les seeds et inscrits dédupliqués, les pools, les brackets Top 8/16/32, les classements, les sets ainsi que les logos/avatars officiels du CDN (parrygg.b-cdn.net) dans la Couche 1.",
        "steps": [
          "Générez une clé API gratuite dans les paramètres de votre compte Parry.gg (cliquez sur le lien « OBTENIR UN JETON GRATUIT ↗ » dans l’onglet Parry.gg).",
          "Basculez l’onglet fournisseur sur « 🟢 Parry.gg », collez soit une URL publique du tournoi (ex. https://parry.gg/your-tournament), SOIT une URL d’administration contenant /_manage/..., puis saisissez votre clé API.",
          "Cliquez sur « 🔌 Connecter & Importer » — fonctionne proprement même sur des tournois de test fraîchement créés / non démarrés (CREATED) avant de lancer le tournoi.",
          "Cliquez sur « 🚀 Charger dans les overlays » pour alimenter Scorebar, VS Splash, Brackets (les 4 vues sans aucun repli DÉMO !) et Résultats tout en conservant 100 % de vos styles visuels."
        ],
        "tips": [
          "Votre clé API Parry.gg reste 100 % locale (en RAM uniquement par défaut, ou enregistrée localement dans data/integrations.json si « Enregistrer le jeton sur le PC » est coché — jamais envoyée ailleurs)."
        ]
      },
      {
        "id": "trn-live-queue",
        "icon": "🎮",
        "shortTitle": "File, Préc./Suiv. & Report",
        "title": "File de stream, barre de match actif (⏮ Préc. / ⏭ Suiv. / Reporter) & Seeding",
        "what": "Gestion des matchs en direct à travers la file de Tournois, la barre globale de match actif (#active-match-bar) et les tiroirs visuels Matchs synchronisés dans Scorebars et VS Splash.",
        "controls": [
          {
            "name": "⏮ Préc. (avec historique de session)",
            "desc": "Revient au match précédent que vous venez de gérer (jusqu’à 20 matchs) ET restaure le score que vous aviez avant d’avancer — idéal si vous avez oublié de corriger un point ou de reporter un set !"
          },
          {
            "name": "⏭ Suivant dans la file",
            "desc": "Passe proprement au prochain set ouvert ou en file de stream."
          },
          {
            "name": "📤 Reporter le résultat",
            "desc": "Envoie le résultat actuel du Scorebar vers Start.gg / Challonge (avec récapitulatif de confirmation) et resynchronise automatiquement la Couche 1 pour mettre les brackets à jour immédiatement."
          },
          {
            "name": "⚔️ VS / 💾 Historique / 🔒 Verrouiller",
            "desc": "Envoie le set actif vers l’Écran VS (VS Splash), enregistre le set dans l’Historique des matchs local ou verrouille le match actif contre tout écrasement accidentel."
          },
          {
            "name": "Sous-onglet 🎯 Seeding & Phases",
            "desc": "Basculez entre Seed initial de l’événement et Seed de phase, contrôlez l’affichage des seeds sur Scorebar / VS / Résultats, recherchez des inscrits et cliquez sur « Synchroniser les seeds P1/P2 en direct »."
          },
          {
            "name": "Sous-onglet 📜 Historique des matchs & H2H",
            "desc": "Suit les sets enregistrés, calcule en direct le bilan face-à-face (Head-to-Head) de l’affiche P1 vs P2 active et exporte l’historique en JSON ou CSV."
          }
        ]
      },
      {
        "id": "trn-demo-clear",
        "icon": "🧹",
        "shortTitle": "Démo & Nettoyage complet",
        "title": "Mode Démo hors ligne (13 jeux) & nettoyage atomique du tournoi",
        "what": "Un simulateur de tournoi 100 % hors ligne (64 inscrits, 4 pools, file de stream, brackets Top 8/16/32 et classements sur 13 jeux) ainsi que l’outil atomique « 🧹 Effacer le tournoi ».",
        "purpose": "Vous permet de répéter tout votre show OBS et Style Studio hors ligne avant le jour J, puis de purger proprement toutes les données de démo ou d’un événement précédent sans laisser de noms, logos ni brackets en cache.",
        "steps": [
          "Pour répéter hors ligne : sélectionnez « ⚡ Démo (Hors ligne) », choisissez l’un des 13 jeux et cliquez sur « 🔌 Connecter & Importer ».",
          "Au moment de passer à un vrai tournoi (ou de clôturer l’événement) : cliquez sur « 🧹 Effacer le tournoi » (dans Tournois ou dans la barre globale supérieure).",
          "Choisissez « 🧹 Nettoyer complètement le tournoi (Recommandé) » pour effacer de manière atomique les anciennes données, pools, brackets, match actif et logos auto sur TOUS les overlays tout en conservant 100 % de vos designs, presets, SFX et jetons API."
        ]
      }
    ]
  },
  {
    "id": "overlay-studio",
    "icon": "🎨",
    "shortTitle": "Overlay Studio",
    "badge": "SCOREBARS PERSONNALISÉS · SANS CODE",
    "title": "Overlay Studio — Créer des Scorebars personnalisés depuis vos propres PNG",
    "summary": "Guide visuel pratique de chaque écran et sous-menu d’Overlay Studio : ce que désignent « Ailes » et « Plaque centrale », la méthode la plus rapide pour démarrer (importez UNIQUEMENT l’Aile P1 et dupliquez-la en miroir vers P2 !), la recoloration multicouche en direct, le découpage de trous pour orbes de round, les plaques personnalisées Barre d’événement / Commentateurs, les fonds de contraste et le partage .fgcpack.zip.",
    "topics": [
      {
        "id": "os-concepto-alas",
        "icon": "🦅",
        "shortTitle": "Concept Ailes & méthodes",
        "title": "Que sont les « Ailes », la « Plaque centrale » & les 3 façons de créer votre overlay",
        "badge": "COMMENCEZ ICI · 30 SECONDES",
        "diagram": "overlayStudioAnatomyDiagram",
        "what": "Nous appelons la barre joueur gauche « Aile P1 » et la barre joueur droite « Aile P2 » parce qu’elles se déploient comme des ailes de part et d’autre de la « Plaque centrale » (où s’affichent le Round et le Format au-dessus du chronomètre du jeu).",
        "purpose": "Vous montre les pièces exactes d’un scorebar de jeu de combat et vous aide à choisir le flux de travail le plus simple pour vos visuels, sans vous sentir dépassé.",
        "controls": [
          {
            "name": "◀️ Aile P1 (barre gauche)",
            "desc": "La plaque graphique gauche qui accueille le drapeau P1, Sponsor + Nom et Score. Exportez-la VIDE (PNG transparent, sans aucun texte ni drapeau dessiné dessus)."
          },
          {
            "name": "▶️ Aile P2 (barre droite — clonée automatiquement !)",
            "desc": "Inutile de dessiner P2 séparément si les deux côtés sont symétriques : importez UNIQUEMENT l’Aile P1 et le studio la met en miroir vers P2 automatiquement (tout en vous laissant modifier la couleur de P2 indépendamment !)."
          },
          {
            "name": "🏆 Plaque centrale (optionnelle)",
            "desc": "Petite barre ou badge central supérieur pour « WINNERS FINALS · FT3 » au-dessus du chronomètre. Ignorez-la si votre design place le texte du round librement sans plaque."
          },
          {
            "name": "🏷️ Barre d’événement & 🎙️ Commentateurs (optionnels)",
            "desc": "Plaques broadcast optionnelles en bas d’écran. Si vous les importez, elles remplacent automatiquement la Barre d’événement / les Commentateurs intégrés dans OBS."
          }
        ],
        "tips": [
          "Recommandé pour 90 % des designs : choisissez « 🧩 Pièces modulaires (Ailes + Centre) » et importez d’abord UNIQUEMENT le PNG de votre Aile P1. Vous pouvez la cloner/mettre en miroir vers P2 en 1 clic, recolorer P2 et conserver des animations d’entrée OBS indépendantes Gauche (←) / Droite (→).",
          "Vous souhaitez un visuel asymétrique (graphisme différent entre P1 et P2) ? Décochez simplement « 🪞 Miroir P1 » et importez un PNG d’Aile P2 distinct.",
          "Vous voulez plusieurs pièces recolorables séparément (comme des gants Kazuya + ombre de nom + plaque FT) ? Exportez chaque pièce dans son propre PNG et ajoutez-les via « + Pièce latérale (P1+P2) » ou « + Pièce centrale ».",
          "Vous avez déjà tout aplati en un seul PNG transparent 1920×1080 ? Utilisez « 🖼️ 1 image complète (1920×1080) » — gardez simplement en tête qu’elle s’anime d’un seul bloc plutôt qu’en ailes séparées."
        ]
      },
      {
        "id": "os-hub-referencias",
        "icon": "🏠",
        "shortTitle": "Hub & Références 1080p",
        "title": "Hub du Studio & téléchargement des références de base 1080p (avant Photoshop/Canva)",
        "badge": "ÉTAPE 0 · PRÉPARATION GRAPHIQUE",
        "diagram": "overlayStudioWorkflowDiagram",
        "media": [
          {
            "src": "/assets/tutorials/os-hub-overview.jpg",
            "kind": "img",
            "badge": "HUB DU STUDIO",
            "caption": "Hub du Studio : changez de module (Scorebars / Résultats à venir), créez de nouveaux overlays, récupérez des références de jeu 1080p ou gérez vos scorebars personnalisés enregistrés."
          },
          {
            "src": "/assets/tutorials/os-refs-download.webp",
            "kind": "gif",
            "badge": "GIF · 7 JEUX",
            "caption": "Sélecteur Références de base (1080p) en 1 clic : téléchargez la capture de gameplay réelle (Aperçu) OU le guide transparent des zones sûres HUD pour chacun des 7 jeux."
          }
        ],
        "what": "L’écran d’accueil d’Overlay Studio depuis lequel vous démarrez de nouveaux scorebars personnalisés, ouvrez/dupliquez/exportez/supprimez ceux existants et téléchargez des fichiers de référence de jeu 1920×1080 précis au pixel.",
        "steps": [
          "Avant de dessiner dans Photoshop, Canva, Figma, Photopea ou GIMP, cliquez sur « 🖼️ Références de base (1080p) ▾ ».",
          "Cliquez sur « 🖼️ Aperçu » à côté de votre jeu (Tekken 8, SF6, 2XKO, Fatal Fury, Smash, Avatar, MK1) pour télécharger une capture de gameplay exacte en 1920×1080 — placez-la en calque inférieur dans Photoshop afin de voir barres de vie, portraits et orbes de round à l’échelle réelle.",
          "Cliquez éventuellement sur « 📐 Guide » pour télécharger également le PNG transparent 1920×1080 des zones sûres du HUD (ROUGE = HUD du jeu à ne pas recouvrir, VERT = zone sûre des ailes, CERCLES CYAN = emplacement exact des orbes de round).",
          "IMPORTANT : masquez ou supprimez le calque Aperçu/Guide avant d’exporter votre PNG transparent !",
          "De retour dans le Hub du Studio, saisissez un nom de Scorebar, choisissez votre jeu cible et cliquez sur « 🧩 Pièces modulaires (Ailes + Centre) » (ou glissez directement votre PNG sur la carte !)."
        ],
        "controls": [
          {
            "name": "🎛️ Scorebars / 🏆 Résultats (Bientôt)",
            "desc": "Sélecteur de périmètre supérieur préparant Overlay Studio aux futurs modèles personnalisés de Résultats / Top 8 aux côtés des Scorebars."
          },
          {
            "name": "✏️ Reprendre « <Overlay> » → / 🏠 Hub du Studio",
            "desc": "Reprenez instantanément votre dernier overlay édité depuis le Hub, ou revenez au Hub à tout moment depuis la barre supérieure de l’éditeur."
          },
          {
            "name": "📂 Mes Scorebars personnalisés",
            "desc": "Galerie de miniatures en direct affichant les DEUX ailes à l’échelle réelle avec Éditer, Utiliser/Direct, Exporter .zip, Dupliquer en 1 clic et Suppression en 2 clics."
          }
        ]
      },
      {
        "id": "os-paso1-alas",
        "icon": "🖼️",
        "shortTitle": "Étape 1 · Importer les Ailes",
        "title": "Étape 1 (Visuels) : quoi importer, comment importer & miroir auto P1 → P2",
        "badge": "ÉTAPE 1 · VISUELS PRINCIPAUX",
        "media": [
          {
            "src": "/assets/tutorials/os-step1-wings.jpg",
            "kind": "img",
            "badge": "ÉTAPE 1 · AILES",
            "caption": "Barre latérale Visuels (Étape 1) : importez l’Aile P1, laissez Miroir P1 activé (retournement auto vers P2 avec couleur indépendante) et ajoutez éventuellement la Plaque centrale."
          }
        ],
        "what": "L’endroit où vous importez vos fichiers graphiques (PNG, WebP, SVG, GIF ou vidéo WebM transparente) et décidez si P2 reflète P1 automatiquement ou utilise son propre visuel.",
        "steps": [
          "Importez UNIQUEMENT « ◀️ Aile P1 (barre gauche) » : glissez-déposez ou cliquez sur Importer PNG. Les ailes recadrées de toute taille (ex. 520×64 px) fonctionnent parfaitement — inutile de les agrandir en 1920×1080 !",
          "Vérifiez « ▶️ Aile P2 (barre droite) » : avec « 🪞 MIROIR P1 » coché (par défaut), P2 apparaît aussitôt retournée horizontalement. Déplacez P1 sur le canevas et P2 suit en symétrie.",
          "Besoin d’un visuel différent sur P2 (ex. badge ou texte asymétrique) ? Décochez « 🪞 MIROIR P1 » et importez votre PNG P2 séparé.",
          "Optionnel « 🏆 Plaque centrale » : importez votre visuel central round/FT et il se centre automatiquement en haut au milieu.",
          "Visuels supplémentaires optionnels (en bas de l’Étape 1) : « 🧤 Visuel de premier plan » se place AU-DESSUS des noms des joueurs (idéal pour des gants, étincelles ou cadres superposés), et « 🔥 Image Match Point personnalisée » s’affiche UNIQUEMENT lorsqu’un joueur atteint le Match Point."
        ],
        "tips": [
          "Récupération intelligente d’aile recadrée : si vous déposez par erreur une petite aile recadrée dans l’emplacement « 1 PNG complet 1080p », Overlay Studio le détecte automatiquement et la convertit en Aile P1 + Aile P2 en miroir pour qu’elle ne s’étire jamais !",
          "Utilisez l’icône 🔒 Verrouiller sur n’importe quelle carte visuelle une fois positionnée afin de ne jamais déplacer l’arrière-plan par erreur en ajustant les noms des joueurs."
        ]
      },
      {
        "id": "os-paso1-piezas-recolor",
        "icon": "🎨",
        "shortTitle": "Multi-pièces & Recoloration",
        "title": "Pièces multicouches & recoloration en direct (gant, ombre de nom, barre FT, clous...)",
        "badge": "DESIGN PRO · ZÉRO PHOTOSHOP",
        "diagram": "overlayStudioRecolorDiagram",
        "media": [
          {
            "src": "/assets/tutorials/os-recolor-modes.webp",
            "kind": "gif",
            "badge": "GIF · PALETTES EN DIRECT",
            "caption": "Un même scorebar personnalisé recoloré en direct en Crimson, Obsidian Gold, Reina Purple, Emerald & EVO Navy grâce à Couleur 3D + Liaisons de couleur."
          }
        ],
        "what": "Vous permet d’importer des calques PNG séparés (ex. Gant, Barre d’ombre du nom, Plaque FT centrale, Clous métalliques) et de recolorer chacun indépendamment — dans Overlay Studio OU en direct pendant un tournoi depuis Scorebars → Style Studio.",
        "steps": [
          "Dans Photoshop/Canva, masquez tous les autres calques et exportez chaque partie recolorable dans son propre PNG transparent (ex. glove_p1.png, name_shadow_p1.png, studs_p1.png, ft_bar.png).",
          "Dans Étape 1 → « 🧩 Ajouter une pièce graphique supplémentaire (Overlay multi-pièces) », cliquez sur « + 🪞 Pièce latérale (P1+P2) » pour les éléments présents des deux côtés (clonage auto P1 → P2 !) ou sur « + 🏆 Pièce centrale » pour les éléments centraux.",
          "Nommez clairement chaque pièce (ex. « Gant », « Ombre du nom ») et définissez leur ordre d’empilement avant/arrière avec les flèches ▲ / ▼.",
          "Choisissez le mode de recoloration de chaque pièce : utilisez « 🎨 Couleur 3D » pour les graphismes ombrés/biseautés (préserve tout le volume 3D et les ombres !), « 💧 Remplissage Alpha » pour les formes plates/ombres, « 🌈 Teinte » pour faire pivoter une bande d’accent sur une barre sombre, ou « Original » pour la laisser intacte.",
          "Choisissez sa « Liaison couleur Scorebars » : liez les plaques principales à 🔗 Principal P1/P2, les ombres d’arrière-plan à 🔗 Surface de plaque / Fond, les barres FT à 🔗 Centre / FT, les parties indépendantes à 🎛 Couleur propre, ou les logos/clous métalliques à 🔒 Garder le visuel original (jamais teinté)."
        ],
        "tips": [
          "Astuce pour une recoloration optimale : exportez votre pièce de base en BLANC pur, GRIS CLAIR ou couleur vive saturée — « 🎨 Couleur 3D » recolore même proprement les barres sombres ou noires ombrées tout en conservant les reflets !",
          "Une fois actif dans Scorebars, CHAQUE pièce graphique visible apparaît dans la barre de pastilles « 🎨 Couleurs des pièces personnalisées en direct » : cliquez sur une pièce dans l’aperçu pour surligner sa pastille en cyan, recolorez UNIQUEMENT cette pièce (même lorsqu’une palette Dégradé/Uni de Style Studio est active !), effacez une surcharge avec ✕, copiez P1 → P2 ou cliquez sur « 💾 Enregistrer dans Personnalisé » pour figer définitivement votre nouveau rendu !"
        ]
      },
      {
        "id": "os-paso1-inferiores",
        "icon": "🏷️",
        "shortTitle": "Étape 1 · Événement & Casters",
        "title": "Étape 1 (Plaques inférieures) : tiers inférieurs Barre d’événement & Commentateurs personnalisés",
        "badge": "OPTIONNEL · REMPLACEMENT AUTO OBS",
        "media": [
          {
            "src": "/assets/tutorials/os-step1-lowerthirds.jpg",
            "kind": "img",
            "badge": "TIERS INFÉRIEURS",
            "caption": "Importez vos PNG Barre d’événement & Commentateurs à l’Étape 1 : les emplacements dynamiques Titre/Sous-titre et Caster 1/2 sont créés automatiquement en bas du canevas 1080p."
          }
        ],
        "what": "Plaques graphiques personnalisées optionnelles en bas du cadre 1920×1080 pour la Barre d’événement de votre tournoi et le poste des Commentateurs, entièrement synchronisées avec les interrupteurs de Scorebars et Event Bar Studio.",
        "steps": [
          "Faites défiler l’Étape 1 jusqu’à « 🏷️ Plaques Barre d’événement & 🎙️ Commentateurs ».",
          "Déposez ou importez le PNG de votre Barre d’événement (ex. 600×84 px transparent) — Overlay Studio la place en bas au centre et crée automatiquement les calques texte dynamiques Titre et Sous-titre à l’intérieur.",
          "Déposez ou importez le PNG des Commentateurs (ex. 760×84 px transparent) — les emplacements Nom + @Handle de Caster 1 et Caster 2 sont créés automatiquement à l’intérieur.",
          "Activez « 🏷️ Tester Événement » et « 🎙️ Tester Casters » dans la barre supérieure du Studio pour prévisualiser et ajuster le placement des textes (vous pouvez aussi activer Bandeau d’événement, Logo d’événement, Caster 3 ou Logo Casters à l’Étape 2 !).",
          "Chaque plaque dispose de sa propre barre Couleur 3D / Remplissage Alpha / Teinte afin de s’harmoniser avec votre palette broadcast ou de réagir en direct aux couleurs personnalisées de la Barre d’événement."
        ],
        "tips": [
          "Remplacement automatique intelligent : si vous n’importez PAS de plaque personnalisée Barre d’événement ou Commentateurs, la Barre d’événement et les Commentateurs intégrés continuent de fonctionner automatiquement dans OBS.",
          "Empilement auto sans chevauchement : activer simultanément la Barre d’événement et les Commentateurs dans OBS empile automatiquement les Commentateurs proprement au-dessus de la Barre d’événement — et l’échelle/décalage global du Scorebar supérieur ne pousse JAMAIS les plaques inférieures hors écran !"
        ]
      },
      {
        "id": "os-paso2-elementos",
        "icon": "🧩",
        "shortTitle": "Étape 2 · Éléments dynamiques",
        "title": "Étape 2 (Éléments) : scanner Auto-Fit, données en direct & déplacement miroir",
        "badge": "ÉTAPE 2 · PLACEMENT",
        "media": [
          {
            "src": "/assets/tutorials/os-step2-elements.jpg",
            "kind": "img",
            "badge": "ÉTAPE 2 · DÉPLACEMENT MIROIR",
            "caption": "Déplacez ou redimensionnez n’importe quelle boîte P1 (contour bleu) et P2 (contour pointillé violet en miroir) s’aligne symétriquement en temps réel !"
          }
        ],
        "what": "Activez les éléments de données broadcast en direct à afficher sur votre overlay (Noms, Scores, Round, Drapeaux, code ISO pays, @Handles, Seeds, Personnages, [W]/[L], Match Point, Logos et textes de tiers inférieur) puis déplacez-les directement sur votre visuel.",
        "steps": [
          "Cliquez sur le bouton violet « ✨ Auto-Fit des textes dans mon visuel » : le scanner alpha analyse les pixels opaques exacts de vos ailes PNG et place proprement les drapeaux, noms de joueurs, scores et round en 1 seconde.",
          "Cochez UNIQUEMENT les éléments utilisés par votre scorebar (laissez les autres décochés pour garder un HUD épuré).",
          "Déplacez et redimensionnez chaque élément directement sur le canevas. Laissez « 🪞 Miroir temps réel P1 ⇄ P2 » activé pour que l’alignement de P1 se reflète automatiquement sur P2 !",
          "Maintenez Alt en glissant si vous souhaitez déplacer UN SEUL côté sans toucher à l’autre. Utilisez les touches fléchées pour des micro-ajustements de 1 px (Shift + Flèches = 10 px) et Ctrl+Z pour annuler.",
          "Cliquez sur la petite icône palette 🎨 à côté d’une ligne d’élément pour accéder directement à ses polices et couleurs à l’Étape 3."
        ]
      },
      {
        "id": "os-paso3-estilo",
        "icon": "✨",
        "shortTitle": "Étape 3 · Style, Masque & Trous",
        "title": "Étape 3 (Style) : polices personnalisées, masque d’aile pour drapeaux & découpe d’orbes de round",
        "badge": "ÉTAPE 3 · FINITION & SAUVEGARDE",
        "media": [
          {
            "src": "/assets/tutorials/os-step3-style.jpg",
            "kind": "img",
            "badge": "ÉTAPE 3 · CONTRÔLES",
            "caption": "Sélectionnez n’importe quel élément sur le canevas ou via les pastilles supérieures pour personnaliser polices, couleurs, masque d’aile, découpes d’orbes de round et intro OBS."
          },
          {
            "src": "/assets/tutorials/os-holepunch-flagclip.webp",
            "kind": "gif",
            "badge": "GIF · DÉCOUPE D’ORBES",
            "caption": "Découpe d’orbes de round en temps réel : percez des cercles Tekken 8, fenêtres pilules ou losanges 100 % transparents directement dans votre PNG sans rouvrir Photoshop !"
          }
        ],
        "what": "Éditeur de style contextuel : cliquez sur un calque Texte pour régler polices/couleurs/contours, sur un Drapeau/Personnage pour le découper au pixel près dans la silhouette de votre Aile ou biseauter ses angles, ou sur un calque Visuel pour percer des trous transparents pour les orbes de round !",
        "controls": [
          {
            "name": "🔤 Polices & + Importer une police (.TTF/.OTF/.WOFF2)",
            "desc": "Choisissez une police broadcast intégrée, une police installée sur votre PC ou embarquez directement une police dans votre pack d’overlay. L’Auto-Fit (ajustement auto du texte) garde même les tags très longs parfaitement lisibles."
          },
          {
            "name": "🎭 Masquer selon l’Aile (masque d’écrêtage Photoshop)",
            "desc": "Sélectionnez un calque Drapeau/Avatar et activez cette option : le drapeau se découpe au pixel près à l’intérieur des courbes et bordures de votre PNG d’Aile, avec marge intérieure (Inset) optionnelle de 1–10 px."
          },
          {
            "name": "✂️ Presets de découpe & éditeur 4 coins sur canevas",
            "desc": "Inclinez nettement les drapeaux (/ \\ Lame, Trapèze, Chevron, Hexagone) OU cliquez sur « ✂️ Éditer les 4 coins sur le canevas » pour déplacer librement chaque coin (miroir auto P1 ⇄ P2 !)."
          },
          {
            "name": "🕳️ Découpes d’orbes de round (emporte-pièce)",
            "desc": "Sélectionnez n’importe quel calque Aile/Visuel pour percer des trous 100 % transparents (Tekken 8 3 ○, Fenêtre pilule T8, SF6 2 ○, Losange, Carré) avec curseurs X/Y/Rayon/Espacement en direct — zéro retouche dans Photoshop !"
          },
          {
            "name": "🎬 Animation d’entrée OBS & 💾 Enregistrer l’overlay",
            "desc": "Choisissez comment votre scorebar apparaît dans OBS (Ailes + Chute centrale, Balayage central, Chute du haut, Zoom Pop), testez avec ▶ Intro et cliquez sur 💾 Enregistrer l’overlay pour mettre à jour votre carte en direct."
          }
        ]
      },
      {
        "id": "os-lienzo-pruebas",
        "icon": "🖥️",
        "shortTitle": "Canevas, Noir/Blanc & Tests",
        "title": "Barre du canevas : fonds de contraste noir et blanc unis, guides & tests de résistance",
        "badge": "CONTRÔLE QUALITÉ",
        "media": [
          {
            "src": "/assets/tutorials/os-contrast-backdrops.webp",
            "kind": "gif",
            "badge": "GIF · CONTRASTE & GUIDES",
            "caption": "Alternez Tekken 8 → Blanc uni → Noir uni → Guides sûrs HUD (avec orbes de round cyan) → Recadrage HUD supérieur en 1 clic sans modifier le jeu cible enregistré !"
          }
        ],
        "what": "La barre d’inspection en direct située juste au-dessus du canevas 1920×1080 pour vérifier l’alignement, les bords alpha, le contraste et les cas extrêmes de match avant de passer à l’antenne.",
        "controls": [
          {
            "name": "🖼️ Arrière-plan (7 jeux + Transparent + ⬛ Noir + ⬜ Blanc)",
            "desc": "Testez par-dessus l’un des 7 vrais jeux de combat, la grille transparente pour vérifier l’alpha, ou le Noir uni / Blanc uni pour contrôler les ombres portées, lueurs et contrastes de texte. Les fonds utilitaires n’écrasent JAMAIS le jeu cible de votre overlay."
          },
          {
            "name": "🔍 Recadrage HUD haut & 📐 Guides HUD",
            "desc": "Recadrage HUD haut zoome fortement sur la bande supérieure du scorebar pour un alignement au pixel près ; Guides HUD superpose les zones rouges du HUD du jeu et les cercles cyan des orbes de round."
          },
          {
            "name": "🪞 Miroir ON · 🧲 Magnétisme · ✏️ Nom long · ⚡ FX +1",
            "desc": "Miroir maintient la symétrie P1⇄P2 ; Magnétisme aligne bords et centres automatiquement ; Nom long met l’Auto-Fit à l’épreuve avec de très longs tags ; FX +1 teste en direct les animations d’incrément de score."
          },
          {
            "name": "🔥 Tester MP · 🏷️ Tester Événement · 🎙️ Tester Casters · ▶ Intro",
            "desc": "Commutateurs d’aperçu en haut à droite permettant de déclencher à la demande les badges Match Point, la Barre d’événement inférieure, la plaque Commentateurs et l’animation complète d’entrée OBS."
          }
        ]
      },
      {
        "id": "os-modo-pro",
        "icon": "🛠️",
        "shortTitle": "Mode Pro, WebM & .jsx",
        "title": "Mode Pro (Calques) : Z-Index manuel, WebM transparent, CSS & script Photoshop .jsx",
        "badge": "AVANCÉ · OPTIONNEL",
        "media": [
          {
            "src": "/assets/tutorials/os-pro-mode.jpg",
            "kind": "img",
            "badge": "MODE PRO · CALQUES",
            "caption": "Mode Pro en 3 colonnes : pile complète des calques de l’avant vers l’arrière à gauche, canevas 1080p en direct au centre et inspecteur complet Calque / Fusion / Condition / CSS à droite."
          }
        ],
        "what": "Éditeur complet de calques en 3 colonnes destiné aux motion designers et utilisateurs avancés. Vous n’avez jamais BESOIN de l’utiliser pour des scorebars PNG classiques — basculez entre ✨ Mode Facile et 🛠️ Mode Pro à tout moment sans rien perdre.",
        "controls": [
          {
            "name": "+ 🎬 Vidéo WebM (VP9 Alpha)",
            "desc": "Importez des animations WebM transparentes en boucle ou déclenchées à l’intro (cadres lumineux, barres d’énergie, étincelles) directement dans votre scorebar."
          },
          {
            "name": "+ ▭ Plaque forme / + 🔤 Texte / + 🏳️ Drapeau / + 🎨 Perso",
            "desc": "Ajoutez un nombre illimité de calques supplémentaires avec X/Y/W/H/Z/Inclinaison/Rotation/Opacité précis, plus de 30 liaisons de données en direct, 28 conditions de visibilité (ex. uniquement si P1 est en Winners [W]) et modes de fusion."
          },
          {
            "name": "🎨 Onglet Overlay & CSS",
            "desc": "Écrivez des règles CSS isolées personnalisées ou inspectez les polices personnalisées embarquées et les miniatures d’aperçu."
          },
          {
            "name": "🧩 Export_to_FGC_Scorebars.jsx (Script Photoshop)",
            "desc": "Script en 1 clic pour Adobe Photoshop : préfixez vos calques par p1_, p2_, center_, text_ puis lancez Fichier → Scripts → Parcourir pour exporter automatiquement chaque pièce + manifest.json."
          }
        ]
      },
      {
        "id": "os-usar-compartir",
        "icon": "🚀",
        "shortTitle": "Passer en direct & .fgcpack.zip",
        "title": "Passer en direct dans Scorebars, compatibilité Style Studio & partage .fgcpack.zip",
        "badge": "EN DIRECT SUR OBS · PARTAGEABLE",
        "media": [
          {
            "src": "/assets/tutorials/os-marcadores-live.jpg",
            "kind": "img",
            "badge": "EN DIRECT DANS SCOREBARS",
            "caption": "Parité complète avec les presets natifs dans Scorebars : déplacement groupé unifié de l’Aile P1, couleurs indépendantes par pièce en direct (ailes sombres + gants en dégradé), pastille cyan de pièce sélectionnée, réinitialisation par pièce ✕ et 💾 Enregistrer dans Personnalisé."
          }
        ],
        "what": "Comment diffuser votre overlay personnalisé dans OBS en 2 clics, le piloter dans Scorebars exactement comme un preset intégré (déplacement groupé cohérent, couleurs par pièce indépendantes, retour usine en 1 clic, 💾 Enregistrer dans Personnalisé) et le partager sous forme de fichier portable .fgcpack.zip.",
        "controls": [
          {
            "name": "✋ Déplacement groupé cohérent (parité presets natifs)",
            "desc": "Déplacer N’IMPORTE QUELLE pièce de P1 déplace TOUTE l’Aile P1 d’un bloc (visuel + gant + drapeaux + nom + score) avec miroir en direct vers P2 (maintenez Alt pour un seul côté ; double-cliquez pour revenir à 0,0) — sans jamais modifier votre mise en page enregistrée dans le Studio !"
          },
          {
            "name": "🎨 Couleurs de pièces indépendantes en direct + ✕ & ↺ Réinit. surcharges",
            "desc": "Chaque pièce graphique visible possède sa propre pastille de couleur en direct (cliquer sur une pièce dans l’aperçu surligne sa pastille en cyan). Recolorez UNE seule pièce même par-dessus une palette Dégradé/Uni de Style Studio sans déborder sur les pièces voisines ; effacez une pièce avec ✕, copiez P1 → P2 ou affichez le visuel brut non teinté avec ↺ Visuel original."
          },
          {
            "name": "↺ Retour usine sûr (recliquer la carte ou Réinit. thème)",
            "desc": "Les réglages et déplacements en direct restent temporaires et sans risque pendant un stream. Recliquer sur votre carte personnalisée dans Designs → Personnalisé (ou cliquer sur ↺ Réinit. thème / ↺ Réinit. pos.) restaure instantanément votre mise en page et vos couleurs enregistrées dans Overlay Studio."
          },
          {
            "name": "💾 Enregistrer dans Personnalisé (✓ Écraser le personnalisé ?)",
            "desc": "La combinaison mise au point en direct dans Scorebars vous plaît ? Cliquez deux fois sur 💾 Enregistrer dans Personnalisé (confirmation de sécurité en 2 clics) pour intégrer définitivement vos couleurs de pièces, dégradés Style Studio, positions déplacées et polices dans votre overlay personnalisé, sans AUCUN saut visuel et avec mise à jour instantanée de la miniature latérale !"
          }
        ],
        "steps": [
          "Cliquez sur « 💾 Enregistrer l’overlay » dans Overlay Studio afin que votre mise en page initiale et votre miniature en direct soient enregistrées dans data/custom-overlays/.",
          "Allez dans Scorebars → barre latérale Designs → cliquez sur le filtre « 🎨 Personnalisé » → cliquez sur « ▶ Utiliser » sur la carte de votre overlay. C’est prêt ! OBS se met immédiatement à jour sur votre Source navigateur habituelle http://localhost:8787/.",
          "Ajustez librement en direct dans Scorebars : déplacez les Ailes/Centre entiers comme des blocs cohérents, appliquez les palettes/dégradés/FX de Style Studio et surchargez des pièces isolées dans « 🎨 Couleurs des pièces personnalisées en direct ».",
          "Si vous souhaitez conserver définitivement vos réglages en direct, cliquez sur « 💾 Enregistrer dans Personnalisé » → « ✓ Écraser le personnalisé ? ». Si vous faisiez simplement des essais, recliquez sur votre carte personnalisée ou sur « ↺ Réinit. thème » pour revenir proprement aux réglages d’origine !",
          "Partagez ou sauvegardez votre pack personnalisé à tout moment : cliquez sur « 📤 Exporter .zip » pour télécharger un fichier portable .fgcpack.zip (incluant tous les PNG, WebM, polices et styles intégrés) que n’importe qui peut installer en 1 clic via « 📥 Importer .zip »."
        ],
        "tips": [
          "Préservé lors des mises à jour : vos overlays personnalisés résident dans data/custom-overlays/ et ne sont JAMAIS supprimés lors de la mise à jour de FGC Open Scorebars.",
          "Rappel : le positionnement individuel des pièces se fait dans Overlay Studio ; le déplacement dans Scorebars bouge des groupes entiers cohérents, exactement comme pour les presets natifs."
        ]
      }
    ]
  }
];

  const FR_ENGINE_UI = {
  "modalTitle": "FGC Open Scorebars — Centre de tutoriels interactifs",
  "homeBtn": "🏠 Vue d’ensemble et tous les modules",
  "searchPlaceholder": "🔍 Rechercher : contrôles, OBS, Style Studio, 2×2, Pools, Synchronisation...",
  "modulesHeading": "MODULES",
  "tocHeading": "DANS CE TUTORIEL",
  "what": "Qu’est-ce que c’est ?",
  "purpose": "À quoi cela sert-il ?",
  "steps": "Comment l’utiliser (étape par étape)",
  "modifies": "Que modifie-t-il ?",
  "when": "Quand l’utiliser",
  "controls": "Contrôles réels et sous-menus",
  "tips": "Astuces et bonnes pratiques",
  "warnings": "Avertissements et remarques importantes",
  "copy": "Copier",
  "copied": "Copié !",
  "homeHeroTitle": "Maîtrisez FGC Open Scorebars sans tâtonner",
  "homeHeroDesc": "Chaque module ci-dessous est documenté directement à partir des contrôles réels de l’application — incluant le guide complet de tournoi de bout en bout, les schémas de configuration de Source navigateur dans OBS Studio, les guides de Style Studio et des exemples pratiques.",
  "homePlaybookCta": "🎬 Commencez ici : Guide complet de tournoi et de diffusion →",
  "openModule": "Ouvrir le tutoriel →",
  "searchTitle": "Résultats de recherche",
  "searchEmpty": "Aucun sujet de tutoriel ne correspond à cette recherche. Essayez des mots-clés comme OBS, Style Studio, Fondu de drapeau, 2×2, Pools, Round Robin, Synchronisation ou Presets.",
  "clearSearch": "Effacer la recherche",
  "backHome": "← Tous les tutoriels",
  "startTour": "🎯 Lancer la visite guidée",
  "prevMod": "← Précédent :",
  "nextMod": "Suivant →",
  "closeTip": "Fermer le tutoriel (votre travail dans le panneau reste intact)",
  "checkReady": "Prêt",
  "topicsCount": "sujets",
  "checklistTitle": "Liste de contrôle pré-diffusion",
  "clickToEnlarge": "Cliquez pour agrandir le schéma",
  "stepCount": "étapes"
};

  const FR_TOURS = {
  "ui": {
    "stepOfTemplate": "Étape {i} sur {n}",
    "prev": "← Préc.",
    "next": "Suivant →",
    "finish": "✅ Terminer la visite",
    "fullGuide": "📖 Guide complet et OBS",
    "close": "Quitter la visite guidée (Échap)",
    "keysHint": "Touches ← / → · Échap pour quitter"
  },
  "tours": {
    "scorebars": {
      "name": "Visite guidée — Scorebars",
      "steps": [
        {
          "idx": 0,
          "title": "Aperçu en direct et édition directe",
          "body": "Prévisualisez votre Scorebar transparent 1920×1080 sur de véritables fonds de jeu (Tekken 8, SF6, 2XKO, Smash...). Utilisez 🎯 Éditer pour cliquer sur les éléments, ✋ Glisser pour les repositionner, 🪞 Miroir pour la symétrie, 📐 Guides pour les marges HUD et ⬇ Exporter PNG.",
          "tip": "L’aperçu de jeu derrière le Scorebar s’affiche uniquement dans le panneau — il n’apparaît JAMAIS dans OBS."
        },
        {
          "idx": 1,
          "title": "108 designs de Scorebar (10 jeux · 1v1 et 2v2)",
          "body": "Parcourez 108 designs calibrés pour le HUD de 10 jeux de combat (dont Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, DBFZ, UMvC3 et GGST) ainsi que les 🎨 Overlays personnalisés d’Overlay Studio. Tous les designs intègrent l’Auto-Fit automatique pour les noms longs, et vous pouvez cliquer sur 💾 Enregistrer à tout moment pour conserver votre rendu personnalisé.",
          "tip": "Sélectionner un design officiel charge ses réglages d’usine — enregistrez d’abord vos modifications dans ★ Mes Presets !"
        },
        {
          "idx": 2,
          "title": "Tiroir de matchs synchronisés et ⏮ Préc. / ⏭ Suiv.",
          "body": "Lorsqu’un tournoi (Start.gg, Challonge, Parry.gg ou Démo) est synchronisé, cliquez sur cette barre pour ouvrir une liste visuelle filtrable par 📺 Stream, 🔥 Ouverts, ✅ Terminés ou 📋 Tous. Utilisez ⏮ Préc. pour revenir au match précédent avec son score exact restauré !",
          "tip": "Charger un match de tournoi n’écrase JAMAIS le design ni les couleurs de votre Scorebar."
        },
        {
          "idx": 3,
          "title": "Cockpit de match et Packs Jeu / Personnages rapides",
          "body": "Vos commandes de match en direct : Sponsor / Tag, Nom du joueur, 💾 Enregistrer en base, 252 drapeaux Pays + 3 148 Régions + 8 drapeaux Pirate/Mème, [W]/[L], menu déroulant « Personnage » épuré (synchronisé en direct avec la barre Jeu / Pack actif juste en dessous et l’onglet 📦 Packs de personnages !), Score +1/-1, ⇄ Inverser les côtés, Format et @Pseudo intégré.",
          "tip": "Raccourcis clavier lorsque le panneau est actif : Alt+1 / Alt+2 (+1 point), Alt+S (Inverser), Alt+R (Réinitialiser 0-0), Alt+H (Afficher/Masquer)."
        },
        {
          "idx": 4,
          "title": "Contrôle de ronde → Team Battle (+1/−1 et Team Match Point)",
          "body": "Directement dans le Contrôle de ronde, vous pouvez afficher ou masquer EN DIRECT la plaque du tableau Team Battle, ajouter ou retirer des points d’équipe en 1 clic (+1 / −1) ET activer indépendamment le Team Match Point pour l’Équipe A ou l’Équipe B en mode Auto, Manuel ou Désactivé !",
          "tip": "Votre cockpit habituel P1 / Contrôle de ronde / P2 reste 100 % accessible même lorsque Team Battle est actif !"
        },
        {
          "idx": 5,
          "title": "Sous-menu dédié : 🛡️ Tableau Team Battle (6 mises en page et 9 zones)",
          "body": "Personnalisez la plaque collective indépendamment : 6 mises en page broadcast, 3 modes d’harmonie visuelle (s’adapte automatiquement au Scorebar actif !), une carte de repositionnement à 9 zones (3×3, par défaut en ⬇ Bas centre) + glisser-déposer direct à la souris sur l’aperçu, polices PC personnalisées, surface/couleurs et effets Match Point.",
          "tip": "Utilisez ⬇ Bas centre sur Tekken 8 ou SF6 afin de laisser les barres de vie supérieures 100 % dégagées — chaque modification s’actualise en direct dans OBS !"
        },
        {
          "idx": 6,
          "title": "Style Studio → Couleurs et surface",
          "body": "Bienvenue dans Scorebars Style Studio ! Ici, dans Couleurs et surface, vous activez les couleurs personnalisées, changez de matériau (Dégradé, Uni, Verre dépoli, Métallique, Fond du thème), appliquez des palettes en 1 clic et réglez indépendamment les couleurs P1, P2, Centre et Texte.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Style Studio → Polices et polices PC",
          "body": "Choisissez des polices distinctes pour les noms et les chiffres du score, ajustez l’échelle, l’espacement, les majuscules, l’inclinaison et l’ombre — ou importez votre propre police de tournoi .TTF/.OTF/.WOFF2 pour l’utiliser globalement dans Scorebars, VS Splash, Brackets et Résultats.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "Style Studio → Forme et géométrie HUD",
          "body": "Affinez chaque millimètre du Scorebar : échelle globale, écartement des ailes, hauteur de barre, inclinaison des lames, dimensions et style de la plaque centrale de ronde, 6 styles d’intégration de drapeau et badge Match Point automatique.",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "Style Studio → Fondu de drapeau et Drapeau ↔ Logo d’équipe",
          "body": "Sculptez la façon dont les drapeaux Pays / Région en arrière-plan se fondent dans les plaques joueurs grâce à un mini-aperçu P1/P2 en direct — et dépliez le sous-menu « 🏷️ Drapeau ↔ Logo d’équipe / Sponsor » en bas pour alterner automatiquement les tags correspondants (ex. : UYU) avec vos logos locaux dans data/branding/ !",
          "tip": ""
        },
        {
          "idx": 10,
          "title": "Style Studio → FX, Score Pop et entrée OBS",
          "body": "Configurez le délai automatique d’entrée de scène OBS (idéal pour synchroniser avec les transitions Stinger OBS !), les effets cumulables Lueur / Reflet / Bordure, les textures de surface et les animations Score Pop « +1 point » avec des boutons ▶ Tester instantanés.",
          "tip": ""
        },
        {
          "idx": 11,
          "title": "Style Studio → Mes Presets et sauvegarde JSON",
          "body": "Enregistrez l’ensemble du style visuel de votre Scorebar ainsi que vos positions déplacées, ou exportez/importez des fichiers JSON à partager avec vos co-organisateurs. Pour des packs combinés couvrant LES 4 modules visuels, utilisez « 📦 Mes Presets » dans l’en-tête supérieur.",
          "tip": ""
        },
        {
          "idx": 12,
          "title": "Casters et barre d’événement (Tiers inférieurs)",
          "body": "Configurez votre barre d’événement (Titre, Sous-titre, Bandeau (Ticker), Studio de logo d’événement) et jusqu’à 3 Casters / Hosts avec leurs @Pseudos et rôles — protégés automatiquement contre tout chevauchement entre eux ou avec le HUD inférieur de Smash.",
          "tip": ""
        },
        {
          "idx": 13,
          "title": "Audio compatible OBS et SFX personnalisés",
          "body": "16 effets sonores (SFX) de jeux de combat intégrés, importation de fichiers audio personnalisés (MP3/WAV/OGG), 8 déclencheurs automatiques, table d’effets (Soundboard) en direct, packs par Preset, SFX signature par joueur et 3 modes de routage OBS (zéro double écho !).",
          "tip": "Pensez à cocher « Contrôler l’audio via OBS » sur votre Source navigateur dans OBS Studio."
        },
        {
          "idx": 14,
          "title": "URL OBS, OBS Live Dock configurable (/dock.html) et QR mobile",
          "body": "Copiez les 5 URL de Source navigateur OBS (1920×1080), choisissez les blocs affichés dans l’OBS Live Dock compact (/dock.html — File d’attente, Joueurs enregistrés, @Pseudo, Drapeaux Pays / Région et commandes du Carrousel Brackets) ou scannez le QR code hors ligne sur votre téléphone ou tablette via votre Wi-Fi local !",
          "tip": "Besoin de captures étape par étape pour OBS ? Cliquez sur « 📖 Guide complet et OBS » juste en dessous !"
        }
      ]
    },
    "vs": {
      "name": "Visite guidée — VS Splash",
      "steps": [
        {
          "idx": 0,
          "title": "Aperçu : VS 1v1, Matchups 2×2 et 🛡️ Team Battle",
          "body": "Passez en un clic entre ⚔️ VS 1v1 (écran d’intro d’un match), 🧩 Matchups 2×2 (tableau Top 8 à 4 matchs) et 🛡️ Team Battle (effectifs complets des équipes + match FT en cours). Cliquez directement sur n’importe quel élément du canevas pour le sélectionner et le modifier, faites glisser les portraits ou exportez un PNG 1080p !",
          "tip": "Les 3 modes conservent leurs réglages visuels indépendamment — et Team Battle s’affiche en aperçu local sans toucher au direct OBS tant que vous ne cliquez pas sur Publier !"
        },
        {
          "idx": 1,
          "title": "54 designs VS intégrés (adaptés au 1v1, au 2×2 et au Team Battle !)",
          "body": "Choisissez parmi 54 designs broadcast répartis dans les catégories Arcade, Tekken, Esports, Anime et Minimal. Chaque design s’adapte automatiquement non seulement au 1v1 et au 2×2, mais aussi au mode 🛡️ Team Battle lorsque vous cliquez dessus dans ce mode !",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Sélecteur visuel de matchs VS synchronisés",
          "body": "Ouvrez ce tiroir pour sélectionner n’importe quel match de tournoi synchronisé (Stream / Ouverts / Terminés / Tous) et l’envoyer dans VS Splash 1v1 (sans toucher à votre Scorebar en direct !), ou cliquez sur 🧩 Appliquer le Top 8 (2×2) pour remplir le tableau de 4 matchs.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "VS Style Studio → Arrière-plan et motifs",
          "body": "Toute la personnalisation visuelle de VS Splash se trouve ici, dans VS Style Studio ! Arrière-plan contrôle le mode de fond (Thème / Personnalisé / Transparent), les couleurs divisées P1/P2, la géométrie de séparation (1v1) et les motifs animés.",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "VS Style Studio → Tableau 2×2 (4 matchs du Top 8)",
          "body": "Éditeur dédié aux Matchups 2×2 : choisissez des Presets de ronde (Ouverture Top 8, Quarts, Finales ou 4 emplacements personnalisés), tirez 8 personnages au hasard, ajustez les couleurs des cartes/colonnes et cadrez les 8 portraits globalement ou individuellement (glisser + molette sur l’aperçu !).",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "VS Style Studio → Cadre et bandes de bordure 4 côtés",
          "body": "Personnalisez les styles de cadre extérieur (dents arcade, coins cyber, double or, tube néon...) et ajoutez des bandes de bordure stylisées animées en haut, en bas, à gauche ou à droite avec double couleur P1/P2.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "VS Style Studio → Séparateur et emblème VS (1v1)",
          "body": "Personnalisez la ligne de séparation centrale animée (bande X, flux de chevrons, faisceau d’énergie, éclair, inclinaison, vitesse) ainsi que le badge VS central (ailé, losange, hexagone, explosion comic, texte personnalisé, échelle et lueur).",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "VS Style Studio → Plaques et drapeaux (1v1)",
          "body": "Personnalisez les plaques de nom des joueurs (surface, inclinaison, alignement, taille), réorganisez les éléments internes (Score, Avatar, Drapeaux) et fondez les drapeaux Pays / Région dans l’arrière-plan des plaques avec le studio Flag-BG.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "VS Style Studio → Personnages, cadrage global des deux joueurs et Palmarès / Historique",
          "body": "Utilisez le panneau 🌐 Deux personnages (Global P1 + P2) pour ajuster le zoom (50 %–260 %), le décalage horizontal X en miroir ou parallèle, la position verticale Y et le retournement pour les deux combattants à la fois, importez des images 1v1 personnalisées ou passez à l’onglet 🏅 Palmarès et historique pour afficher les résultats de carrière Start.gg avec logos d’événements et les sets V/D en direct du tournoi !",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "VS Style Studio → Plus de 240 packs de jeux, import de dossier et Packs personnalisés",
          "body": "Téléchargez des packs hors ligne pour plus de 240 jeux officiels, importez des PNG personnalisés à l’unité, cliquez sur 📁 Importer un dossier pour charger des dossiers complets de personnages en masse, ou créez des Packs personnalisés locaux réutilisables dans VS 1v1, 2×2, Résultats et Scorebar !",
          "tip": ""
        },
        {
          "idx": 10,
          "title": "Mode Team Battle → Vue d’ensemble, Match actif et clic pour sélectionner",
          "body": "En mode 🛡️ Team Battle, basculez entre 📋 Vue d’ensemble (effectifs complets Équipe A vs Équipe B + score collectif) et ⚔️ Match actif (match FT 1v1 en cours avec la bannière de score collectif en haut). Cliquez sur N’IMPORTE QUEL élément directement sur l’aperçu (En-tête, Équipe A/B, Score, Cartes, Arrière-plan) ou utilisez les pastilles rapides en dessous pour accéder immédiatement à son éditeur !",
          "tip": "Les modifications s’affichent en aperçu local à 60 ips — votre direct OBS reste 100 % protégé jusqu’à ce que vous cliquiez sur 🚀 Publier !"
        },
        {
          "idx": 11,
          "title": "Team Battle → 1️⃣ Match (deux scores), 2️⃣ Équipes et 3️⃣ Historique",
          "body": "Team Battle gère DEUX scores indépendants : (1) le Score collectif d’équipe en haut (matchs remportés par chaque équipe) et (2) le Score individuel du FT en dessous (+1/-1 pour les joueurs actifs). Lorsqu’un FT se termine, cliquez sur ✅ Enregistrer le résultat du match pour attribuer le point d’équipe et réinitialiser automatiquement le FT suivant à 0–0 ! Modifiez les équipes, drapeaux, logos et remplaçants dans 2️⃣ Équipes, corrigez toute erreur sans doublon dans 3️⃣ Historique et diffusez en direct avec 🚀 Publier.",
          "tip": "Les données sont partagées automatiquement entre Scorebars et VS Splash — vous n’aurez jamais à saisir les équipes ou les scores deux fois !"
        },
        {
          "idx": 12,
          "title": "Team Battle → 4️⃣ Design, 🏳️ Arrière-plan de drapeaux, échelle des cartes et polices PC",
          "body": "Dans 4️⃣ Design et couleurs, vous disposez de 5 sous-studios dédiés : 🎨 Thèmes et synchronisation des 48 designs VS, 🏳️ Arrière-plan animé de drapeaux d’équipe (doubles drapeaux/logos avec Fondu enchaîné fluide et 5 dispositions), 📐 Échelle réelle des cartes, géométrie et glisser-déposer direct sur l’aperçu, 🔤 Typographie globale et par élément avec polices PC personnalisées (.TTF/.OTF ou police Windows locale) et 🔥 Match Point & Presets ! De plus, ⬇ Exporter PNG capture une image Team Battle 1920×1080 exacte au ratio 1:1 sans toucher au direct OBS.",
          "tip": ""
        }
      ]
    },
    "brackets": {
      "name": "Visite guidée — Brackets",
      "steps": [
        {
          "idx": 0,
          "title": "4 vues et mode 🛡️ Brouillon vs ⚡ Direct OBS",
          "body": "Basculez entre 🏆 Bracket, 📊 Pools, 📋 Classement et 👥 Inscrits. En mode 🛡️ Brouillon, vous naviguez en toute sécurité sans interrompre le direct OBS tant que vous ne cliquez pas sur 🚀 Envoyer vers OBS ; passez en mode ⚡ Direct si vous souhaitez que chaque clic mette OBS à jour immédiatement !",
          "tip": "Utilisez ↻ Synchroniser toutes les vues pour actualiser les 4 vues dans OBS en une fois (idéal si vous utilisez des scènes OBS séparées !)."
        },
        {
          "idx": 1,
          "title": "Barre contextuelle (Top 8 / 16 / 32 et filtres)",
          "body": "Cette barre s’adapte automatiquement à votre vue active : Top 8/16/32 + Winners/Losers + Origine de Pool dans Bracket ; Tous les Pools / Pool unique (tableau Round Robin + matchs OU arbre d’élimination) dans Pools ; Cut / Pages / Défilement dans Classement ; Colonnes et défilement auto GPU dans Inscrits.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "17 designs de Bracket broadcast",
          "body": "Basculez entre 17 mises en page esports distinctes (CPT, EVO, TWT, EWC, Glass, SF6, Smash...) avec une échelle par défaut plus nette à 100 % (jusqu’à 180 %) et l’Auto-Fit universel — vos données de Bracket, de Pools et de Classement restent toujours intactes.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Mode présentation / Carrousel autonome",
          "body": "Créez une Playlist d’intermission en boucle faisant défiler les diapositives Inscrits (avec option Attendre fin du défilement), Pools (Actuel / Tous / Sélectionnés), Classement et Bracket à l’aide de Presets en 1 clic (Pré-show, Phase de Pools, Phase finale). Le Carrousel tourne de façon autonome dans OBS et peut être mis en pause ou avancé en direct depuis le panneau ou l’OBS Live Dock !",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Données opérationnelles : emplacements de matchs Top 8",
          "body": "Modifiez manuellement n’importe lequel des 11 matchs du Top 8 (joueurs, drapeaux, scores, statut, vainqueur), envoyez un match directement vers Scorebar ou VS 1v1, ou cochez 🔒 Verrouiller pour protéger une modification manuelle lors des resynchronisations de tournoi.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Données opérationnelles : Pools et Pool unique / Arbre",
          "body": "Consultez ou ajustez manuellement la taille des groupes (4, 5, 6, 8+ joueurs), les bilans V-D et les statuts de qualification. Les Pools en Round Robin affichent un tableau de classement clair + le calendrier des rondes ; les Pools à élimination affichent un véritable arbre de Bracket de Pool.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Données opérationnelles : liste illimitée des Inscrits",
          "body": "Affichez TOUS les inscrits du tournoi (64, 128, 256+ sans aucune limite !) grâce aux colonnes configurables, aux filtres Pool / Statut / Recherche, au défilement automatique GPU fluide avec vitesse et pauses réglables, ainsi qu’à l’URL OBS dédiée /brackets?mode=entrants.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Brackets Style Studio → Couleurs et surface",
          "body": "Toute la personnalisation visuelle de Brackets est regroupée dans ✨ Style Studio ! Ici, dans Couleurs et surface, choisissez Thème / Dégradé personnalisé / Transparent (pour afficher vos caméras OBS derrière le Bracket) et remplacez chaque couleur de la palette.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "Brackets Style Studio → Polices et mise en page",
          "body": "Choisissez les polices d’en-tête et de corps (y compris vos polices PC personnalisées !), l’échelle du texte (76 %–180 %), le style d’en-tête, la géométrie des cellules de match (Vif, Chanfreiné, Incliné, Verre, Arrondi) ainsi que le style et l’épaisseur des lignes de connexion.",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "Brackets Style Studio → FX et habillage d’événement",
          "body": "Utilisez ✨ Motifs et FX pour les arrière-plans animés et la chorégraphie d’entrée, et ici dans 🏷️ Habillage et affichage personnalisez les titres, le Bandeau (Ticker), le Studio de logo d’événement et son échelle, ainsi que la visibilité des drapeaux, codes ISO, Seeds et Sponsors.",
          "tip": ""
        }
      ]
    },
    "results": {
      "name": "Visite guidée — Résultats",
      "steps": [
        {
          "idx": 0,
          "title": "Aperçu, Vainqueur 1P, 4 formats (16:9 / 4:5 / 1:1 / 9:16) et cadrage",
          "body": "Activez 👑 Vainqueur 1P pour une mise en avant du champion en solo, basculez entre 16:9 (OBS), 4:5 (Fil), 1:1 (Carré) et 9:16 (Stories/Shorts), faites glisser N’IMPORTE QUEL portrait de personnage + molette pour zoomer, et exportez des PNG natifs haute résolution !",
          "tip": ""
        },
        {
          "idx": 1,
          "title": "38 designs Résultats et Vainqueur 1P sur 13 mises en page",
          "body": "Filtrez 38 modèles (👑 Vainqueur 1P, Majors, SF6, Tekken, Anime, Minimal, 📱 Réseaux sociaux, ★ Mes Presets) couvrant Vainqueur en vedette, Top 8, Top 4, Podium 3, Échelle, Éditorial et Planches comic.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Lien direct avec le Classement du tournoi",
          "body": "Récupérez en direct le Classement Top 8 / Top 12 PROVISOIRE ou FINAL directement depuis Start.gg ou Challonge — sans jamais altérer vos Brackets ni votre Scorebar, et en conservant 100 % du cadrage de vos portraits !",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Données opérationnelles : Joueurs, équipes multi-personnages et fonds de drapeaux",
          "body": "Ajustez les 8 rendus d’un coup avec le Cadrage global des images, activez Afficher le Top 12 (9e × 4), éditez noms / drapeaux / personnages / @pseudos, ou cliquez sur 🎯 sur n’importe quelle ligne pour ajouter des équipes multi-personnages (2v2/3v3 comme KOF/DBFZ/UMvC3), des fonds de carte Drapeau Pays / Mème avec opacité réglable et un cadrage individuel par carte !",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Results Style Studio → Mise en page et infos",
          "body": "Bienvenue dans Results Style Studio ! Ici, dans Mise en page et infos, vous alignez les informations des joueurs, ajoutez des voiles de lisibilité, positionnez les badges de rang 1ER–8E, réglez l’espacement des cartes et utilisez des Presets en 1 clic pour la fenêtre de personnage (Gros plan / Corps entier / Large à gauche).",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Results Style Studio → Formes et couleurs",
          "body": "Remplacez n’importe laquelle des 12 architectures de mise en page, choisissez la forme des cartes et les bordures animées, personnalisez l’arrière-plan (Thème / Personnalisé / Transparent), la couleur d’accent et l’Or champion, et affichez ou masquez la couronne, le Sponsor, les @pseudos, le Seed et le nombre d’inscrits.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Results Style Studio → FX et motifs",
          "body": "Chorégraphiez des animations d’entrée en cascade (avec délai en ms entre les cartes), des lueurs ambiantes, des mouvements subtils au repos et des motifs d’arrière-plan animés.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Results Style Studio → En-tête et pack de rendus",
          "body": "Définissez le titre de l’événement, le sous-titre, le nombre d’inscrits, la date / pied de page, choisissez et redimensionnez votre logo via le Studio de logo d’événement, et sélectionnez le jeu ainsi que le pack de rendus de personnages utilisé pour le visuel.",
          "tip": ""
        }
      ]
    },
    "tournaments": {
      "name": "Visite guidée — Tournois",
      "steps": [
        {
          "idx": 0,
          "title": "Barre de synchronisation globale (Couche 1 vs OBS Direct)",
          "body": "🔄 Synchroniser les données télécharge votre tournoi dans la mémoire interne Couche 1 SANS modifier vos Overlays OBS en direct ! Dès que tout est prêt, cliquez une fois sur 🚀 Appliquer à OBS, ou sur 🧹 Effacer lorsque vous changez d’événement.",
          "tip": ""
        },
        {
          "idx": 1,
          "title": "Connecter Start.gg, Challonge, Parry.gg ou Démo",
          "body": "Choisissez Start.gg, Challonge, Parry.gg (prend en charge les URL publiques et _manage ainsi que les événements non démarrés) ou Démo, collez l’URL de l’événement et le jeton API (conservé en RAM uniquement par défaut sauf si vous cochez Enregistrer le jeton sur le PC), puis cliquez sur 🔌 Connecter et importer. L’Auto-Sync du jeu détecte automatiquement le jeu sur les 4 Overlays !",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Flux organisateur guidé en 4 étapes",
          "body": "Suivez les 4 étapes numérotées du début à la fin : 1 · Importer le tournoi → 2 · Préparer les Overlays OBS (🚀 Charger dans les Overlays conserve tous vos designs !) → 3 · Lancer les matchs en direct → 4 · Changer / Clôturer l’événement (🧹 réinitialisation atomique propre avec 0 % de résidu en cache !).",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "File Stream, filtres et chargement de match en 1 clic",
          "body": "Changez d’événement si votre tournoi compte plusieurs jeux, filtrez les sets par File Stream / Ouverts / Terminés / Tous, recherchez n’importe quel joueur et cliquez sur ▶ Charger dans Scorebar ou ⚔️ VS. Utilisez ⏮ Préc. dans la barre de match actif si vous devez revenir en arrière !",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Gestionnaire de Seeding et de phases",
          "body": "Basculez entre le Seed initial de l’événement et le Seed de phase, activez ou désactivez l’affichage du Seed dans Scorebar / VS Splash / Résultats, recherchez parmi tous les inscrits et cliquez à tout moment sur Synchroniser les Seeds P1/P2 en direct.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Historique des matchs et face-à-face en direct (H2H)",
          "body": "Enregistre automatiquement les sets terminés, affiche le score face-à-face (H2H) en direct pour votre affrontement P1 vs P2 actuel (et l’envoie dans VS Splash) et vous permet d’exporter l’Historique des matchs de l’événement en JSON ou CSV.",
          "tip": ""
        }
      ]
    },
    "overlay-studio": {
      "name": "Visite guidée — Overlay Studio",
      "steps": [
        {
          "idx": 0,
          "title": "Hub du studio et sélecteur de module",
          "body": "Bienvenue dans Overlay Studio ! Depuis ce Hub, vous créez de nouveaux Scorebars personnalisés, changez de module (Résultats / Top 8 bientôt disponibles), téléchargez les références de base 1080p pour les 7 jeux et ouvrez ou gérez tous vos Overlays enregistrés.",
          "tip": "Commencez en important UNIQUEMENT le PNG de votre aile P1 — Overlay Studio le clone et le met en miroir pour P2 automatiquement !"
        },
        {
          "idx": 1,
          "title": "Références de base 1080p et guides HUD (7 jeux)",
          "body": "Cliquez ici avant d’ouvrir Photoshop ou Canva pour télécharger la capture de jeu exacte en 1920×1080 (Aperçu) OU le guide transparent des zones sûres HUD (avec les repères de ronds de manche) pour n’importe lequel des 7 jeux pris en charge.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Étape 1 · Visuels (Ailes, pièces supplémentaires et plaques inférieures)",
          "body": "Importez le PNG de votre aile P1 (mise en miroir automatique vers P2 avec Couleur 3D / Remplissage Alpha / Teinte indépendants), ajoutez des pièces colorables supplémentaires (+ Pièce latérale / centrale) ou importez des plaques personnalisées pour la barre d’événement et les Casters en bas.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Étape 2 · Éléments en direct et scanner Auto-Fit",
          "body": "Cliquez sur ✨ Auto-Fit des textes dans mon visuel pour aligner automatiquement les drapeaux, noms, scores et ronde à l’intérieur de vos PNG, activez uniquement les données dont votre Overlay a besoin et faites glisser les cadres avec miroir P1 ⇄ P2 en direct.",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Étape 3 · Polices, découpe de drapeau et perforateur de ronds",
          "body": "Cliquez sur n’importe quel calque pour régler les polices et les couleurs, découpez les drapeaux au pixel près selon la silhouette de votre aile (🎭 Découper sur l’aile), percez des trous 100 % transparents pour les ronds de manche (🕳️ Perforateur) et choisissez votre animation d’entrée OBS.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Barre d’outils du canevas : fonds de contraste, guides et tests en direct",
          "body": "Changez le fond d’aperçu entre les 7 jeux, la grille transparente, ⬛ Noir uni ou ⬜ Blanc uni pour vérifier le contraste sans modifier votre jeu cible. Testez 🔍 Recadrage HUD haut, 📐 Guides HUD, ✏️ Nom long, 🔥 Tester MP, 🏷️ Tester Événement et 🎙️ Tester Casters !",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Mode Pro, parité directe dans Scorebars, Enregistrer en personnalisé et .zip",
          "body": "Passez en 🛠️ Mode Pro à tout moment pour la vidéo WebM, le Z-Index et le CSS. Une fois enregistré, votre Scorebar personnalisé se comporte à l’identique d’un Preset natif dans Scorebars (déplacement de groupe entier, couleurs indépendantes par pièce et 💾 Enregistrer en personnalisé pour figer durablement vos ajustements en direct) — ou cliquez sur 📤 Exporter .zip pour le partager !",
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
    const byId = new Map(FR_MODULES.map(m => [m.id, m]));
    for (const mod of mods) {
      const frMod = byId.get(mod.id);
      if (!frMod) continue;
      applyLocalizedField(mod.shortTitle, frMod.shortTitle, 'fr');
      applyLocalizedField(mod.badge, frMod.badge, 'fr');
      applyLocalizedField(mod.title, frMod.title, 'fr');
      applyLocalizedField(mod.summary, frMod.summary, 'fr');
      if (Array.isArray(mod.topics) && Array.isArray(frMod.topics)) {
        const topicById = new Map(frMod.topics.map(t => [t.id, t]));
        for (const topic of mod.topics) {
          const frTopic = topicById.get(topic.id);
          if (!frTopic) continue;
          applyLocalizedField(topic, frTopic, 'fr');
        }
      }
    }
  }

  window.FGC_TUTORIAL_LOCALES = window.FGC_TUTORIAL_LOCALES || {};
  window.FGC_TUTORIAL_LOCALES.fr = { ui: FR_ENGINE_UI };

  window.FGC_TOUR_LOCALES = window.FGC_TOUR_LOCALES || {};
  window.FGC_TOUR_LOCALES.fr = FR_TOURS;

  injectIntoModules();
})();
