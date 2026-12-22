// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
/* ============================================================================
 * FGC Open Scorebars — European Portuguese (Português de Portugal / pt-PT) Tutorials & Tours
 * Master Source: English (en)
 * Injects .pt fields onto FGC_TUTORIAL_CONTENT.MODULES and registers Tour & UI copy.
 * ============================================================================ */
(function () {
  'use strict';

  const PT_MODULES = [
  {
    "id": "workflow",
    "icon": "🎬",
    "shortTitle": "Fluxo Completo de Emissão",
    "badge": "COMEÇA AQUI · GUIA COMPLETO",
    "title": "Guia Completo de Torneio e Transmissão (do Início ao Fim)",
    "summary": "Não sabes como planear a tua transmissão? Segue este guia intuitivo passo a passo, desde abrir o OBS até publicar o teu PNG final do Top 8 — inclui o funcionamento dos pontos, Match Point, passagem para o Match seguinte, ritmo de cenas no OBS, Team Battle, 2v2 Doubles e todas as possibilidades.",
    "topics": [
      {
        "id": "wf-prep",
        "icon": "🧰",
        "shortTitle": "0. Preparação Pré-Direto",
        "title": "Fase 0 — 15 Minutos Antes de Entrar em Direto (Configuração Sem Stress)",
        "badge": "ANTES DO DIRETO",
        "diagram": "liveBroadcastTimeline",
        "what": "A lista de verificação exata a concluir uma única vez antes de clicares em «Iniciar Transmissão» no OBS, para que cada design, retrato de personagem, bandeira, efeito sonoro e lista de torneio fique pronta offline.",
        "purpose": "Separa a preparação criativa (escolher visuais, logótipos, tipos de letra e packs de personagens) da operação em direto (clicar em +1, mudar de cena e avançar para o Match seguinte).",
        "steps": [
          "Executa Start_Scorebar.bat (mantém a janela do terminal aberta) e verifica se o indicador no canto superior direito mostra «🟢 Servidor Local OK».",
          "No OBS Studio, cria 4 a 5 cenas limpas em 1920×1080: (1) Gameplay com http://localhost:8787/ acima da Captura de Jogo, (2) VS Splash com /vs.html, (3) Brackets/Pools com /brackets, (4) Resultados Finais com /top8 e, opcionalmente, (5) Hub de Áudio /audio.html. Mantém a opção «Desligar fonte quando não estiver visível» DESMARCADA em todas elas.",
          "Conforto profissional opcional: adiciona http://localhost:8787/dock.html (OBS Live Dock compacto, configurável em OBS & LAN) ou /panel.html como Painel de Navegador Personalizado no OBS, OU lê o código QR em Scorebars → OBS & LAN num telemóvel ou tablet.",
          "És novo no painel? Usa os seletores do cabeçalho superior para alternar entre ✨ Modo Simples / Completo, abrir o assistente 🚀 Início Rápido em 60 Segundos e escolher o idioma no menu pendente (EN / ES / JA / DE / FR / IT / PT).",
          "Escolhe o teu jogo e identidade visual: seleciona o teu design de Scorebar (108 designs em 10 jogos, incluindo DBFZ, UMvC3 e GGST), o design de VS Splash (54 designs), o design de Brackets (17) e o design de Resultados (38). Ao escolheres um jogo em Scorebars, VS Splash, Brackets ou Resultados, os packs de personagens e os distintivos do jogo sincronizam-se automaticamente nos 4 overlays!",
          "Em Scorebars → 📦 Packs de Personagens (ou VS Splash → Packs), clica em Transferir Pack para o teu jogo ativo, para que todos os retratos de personagens carreguem localmente offline (de forma instantânea e sem erros de CORS).",
          "Guarda todo o teu visual com um clique através de «★ Os Meus Presets» (cabeçalho superior) → Guardar Pack de Transmissão (ou exporta/importa ficheiros JSON para partilhar presets com a comunidade).",
          "Se usares Start.gg, Challonge ou Parry.gg: abre Torneios, liga o teu evento (a Sincronização Automática de Jogo deteta o jogo sozinha!), clica em «🔄 Sincronizar Dados» e clica uma vez em «🚀 Carregar nos Overlays» para preencher automaticamente o Título do Evento, o Logótipo Oficial, os Brackets, a Classificação e os Inscritos sem alterar os teus estilos visuais."
        ],
        "tips": [
          "Queres ensaiar tudo offline na noite anterior? Vai a Torneios → ⚡ Demo (Offline), escolhe o teu jogo, pratica o torneio completo e clica em «🧹 Limpar Torneio» quando terminares!",
          "Se usares uma transição Stinger no OBS, define o Atraso de Entrada (ms) correspondente em Scorebars → Style Studio → FX e Entrada, para que a Scorebar entre animada logo após a transição terminar."
        ]
      },
      {
        "id": "wf-modes",
        "icon": "🧭",
        "shortTitle": "1. Escolher Modo de Evento",
        "title": "Fase 1 — As 4 Formas de Gerir um Evento (Escolhe a Adequada ao Teu Caso)",
        "badge": "4 FLUXOS",
        "diagram": "broadcastModesMatrix",
        "what": "O FGC Open Scorebars adapta-se a 4 tipos distintos de evento a partir do mesmo painel de controlo — e podes até combiná-los na mesma transmissão.",
        "controls": [
          {
            "name": "🏆 A. Torneio Oficial (Start.gg / Challonge)",
            "desc": "Ideal para Brackets de 8 a 512+ jogadores. Lista de Inscritos automática, Pools (Round Robin e Eliminação), Árvores de Pools, Brackets Top 32/16/8, Fila de Stream, Próximo Match em 1 clique e envio direto de resultados."
          },
          {
            "name": "🎮 B. Local / Semanal / Casual (100% Manual)",
            "desc": "Sem necessidade de tokens de API. Guarda os jogadores habituais uma única vez na tua Base de Dados de Jogadores (tag, país, região, personagem, avatar) e carrega qualquer jogador em 2 segundos no menu pendente Nome ▾. Edita Brackets e Resultados do Top 8 manualmente em qualquer momento."
          },
          {
            "name": "🛡️ C. Team Battle / Crew / Comunidades",
            "desc": "Criado para duelos País vs País, Região vs Região, Clube vs Clube ou Crew Battles 5v5. Botões grandes +1/−1 dedicados à pontuação da equipa (atualizam a placa da Scorebar e o VS Splash em direto), enquanto a secção normal P1/P2 abaixo gere o Set FT individual."
          },
          {
            "name": "👥 D. 2v2 Doubles / Duplas (SSBU e 2XKO)",
            "desc": "Escolhe qualquer design «2v2 / Doubles» na barra lateral de Scorebars: os campos de Companheiro de Equipa, 2.º Campeão e Fuse (2XKO), ou as bandeiras de País/Região do parceiro desbloqueiam-se automaticamente."
          }
        ],
        "tips": [
          "Cada alteração em Scorebars, VS Splash, Team Battle e Resultados entra EM DIRETO no OBS em tempo real (sem precisar de clicar em Publicar). APENAS o separador Brackets dispõe de um interruptor seguro de Modo Rascunho para poderes consultar outras Pools ou fases sem interferir no OBS."
        ]
      },
      {
        "id": "wf-live-match",
        "icon": "🎮",
        "shortTitle": "2. Pontos e Match em Direto",
        "title": "Fase 2 — Como Funcionam Pontos, Match Point, Lados, [W]/[L] e Atalhos em Direto",
        "badge": "OPERAÇÃO PRINCIPAL",
        "diagram": "matchLoopDiagram",
        "what": "Tudo aquilo em que realmente tocas enquanto dois jogadores se enfrentam na transmissão: atribuir ou corrigir pontos, ativar o Match Point automático, trocar de lados, definir [W]/[L] nas Grand Finals e ocultar o HUD.",
        "steps": [
          "Confirma jogadores e personagens: verifica se P1 (Esquerda) e P2 (Direita) correspondem ao ecrã do jogo. Se os jogadores se sentaram em lados trocados no palco, prime «⇄ Trocar Lados» (Alt+S) — troca nomes, tags, bandeiras, personagens E pontuações em 1 clique (e mantém automaticamente preciso o envio de resultados para o Start.gg/Challonge!).",
          "Escolhe a Ronda e o Formato: clica num atalho rápido de ronda (Pools, Top 16, Top 8, W. Semis, W. Finals, L. Finals, Grand Finals, GF Reset) e define o Formato (FT2, FT3, FT5, BO3, BO5...).",
          "Compreende o Match Point Automático (🔥): NUNCA precisas de ativar o Match Point manualmente! Consoante o Formato, o distintivo 🔥 e o efeito sonoro surgem de forma automática quando um jogador está a 1 jogo da vitória (FT2 = com 1 pt, FT3 = com 2 pts, FT5 = com 4 pts, FT10 = com 9 pts, BO3 = com 1 pt, BO5 = com 2 pts).",
          "Regista cada jogo em tempo real: clica nos botões grandes «+1 PONTO P1» / «+1 PONTO P2» (ou prime Alt+1 / Alt+2). Enganaste-te? Clica em «-1 Remover ponto» (ou Alt+Shift+1 / Alt+Shift+2). Precisas de recomeçar o Set? Clica em «↺ Repor 0-0» (Alt+R).",
          "Grand Finals [W] / [L] e GF Reset: define o finalista de Winners como [W] e o finalista de Losers como [L]. Se o jogador [L] vencer o primeiro Set, muda ambos os jogadores para [L], clica na etiqueta de ronda «GF Reset» e clica em «↺ Repor 0-0»!",
          "Pausas limpas e seleção de personagens: prime Alt+H (ou «👁 Overlay ON/OFF» na barra superior) para ocultar suavemente a Scorebar durante ecrãs de carregamento ou pausas, e volta a premir Alt+H (ou Alt+E para repetir a entrada) quando o combate começar."
        ],
        "controls": [
          {
            "name": "Alt + 1 / Alt + 2",
            "desc": "+1 Ponto para o Jogador 1 / Jogador 2 (atualização instantânea no OBS + SFX)"
          },
          {
            "name": "Alt + Shift + 1 / 2",
            "desc": "Correção de -1 Ponto para P1 / P2"
          },
          {
            "name": "Alt + S / Alt + R",
            "desc": "Trocar Lados (P1 ⇄ P2) / Repor Pontuação para 0–0"
          },
          {
            "name": "Alt + H / Alt + E",
            "desc": "Mostrar/Ocultar Scorebar suavemente / Repetir Entrada Animada no OBS"
          }
        ],
        "tips": [
          "Podes desativar o Match Point em qualquer altura com a caixa de seleção «MATCH POINT» no Controlo de Ronda se estiveres a transmitir jogos casuais ou exibições."
        ]
      },
      {
        "id": "wf-next-match",
        "icon": "⏭",
        "shortTitle": "3. Próximo Match e Reporte",
        "title": "Fase 3 — Terminar um Set e Passar para o Match Seguinte com Fluidez",
        "badge": "TRANSIÇÃO EM DIRETO",
        "what": "A sequência exata passo a passo entre o final de um Set e o início do seguinte — tanto para torneios ligados ao Start.gg / Challonge como para eventos manuais ou offline.",
        "steps": [
          "1. Deixa o resultado final visível na transmissão durante 3 a 5 segundos enquanto os jogadores se cumprimentam.",
          "2. (Start.gg / Challonge) Se fores tu a enviar resultados, clica em «📤 Reportar Resultado» na Barra de Match Ativo — confirma o vencedor e a Camada 1 ressincroniza automaticamente. Se outro organizador reportar na mesa do Bracket, basta clicar em «🔄 Sincronizar Dados» (ou deixar a Sincronização Automática 15s ligada).",
          "3. Muda a cena do OBS PARA FORA do Gameplay — corta para a tua cena «VS Splash» ou para a cena «Brackets / Pools» enquanto os comentadores falam. (Nunca alteres os nomes dos jogadores enquanto o ecrã final do combate ainda estiver em direto!)",
          "4A. (Com Start.gg / Challonge) Abre a gaveta «🎯 Match Sincronizado» logo abaixo da pré-visualização (filtra por 📺 Stream ou 🔥 Em Aberto), escolhe o Match seguinte e clica em «✓ Aplicar Match» — OU clica simplesmente em «⏭ Próximo na Fila»! Clica também em «⚔️ Enviar para VS» (ou carrega-o no VS Splash) para o ecrã VS mostrar o duelo seguinte.",
          "4B. (Manual / Sem API) Guarda qualquer jogador novo com 💾, seleciona os dois jogadores seguintes no menu pendente Nome ▾ da Base de Dados de Jogadores (bandeiras, patrocinador, personagem e avatar preenchem-se automaticamente!), clica em «↺ Repor 0-0» e toca na etiqueta da nova Ronda.",
          "5. Anular de emergência — «⏮ Anterior»: clicaste em Próximo demasiado cedo ou esqueceste-te de corrigir/reportar o último Set? Clica em «⏮ Anterior» para regressar de imediato ao Match anterior com a pontuação EXATA restaurada!",
          "6. Assim que os jogadores se sentarem e escolherem personagens, volta a cortar no OBS para a tua cena de Gameplay — a tua Scorebar entra limpa em 0–0, pronta para o próximo Set!"
        ],
        "tips": [
          "Carregar um Match de torneio a partir do Start.gg / Challonge NUNCA altera o tema, as cores, os tipos de letra nem as posições arrastadas da tua Scorebar.",
          "Usa o botão 🔒 Bloquear na Barra de Match Ativo se quiseres impedir que alguém substitua acidentalmente o Match em curso."
        ]
      },
      {
        "id": "wf-between-matches",
        "icon": "📺",
        "shortTitle": "4. Ritmo de Cenas no OBS",
        "title": "Fase 4 — Entre Matches: VS Splash (1v1 / 2×2), Pools, Brackets e Inscritos",
        "badge": "PRODUÇÃO PROFISSIONAL",
        "diagram": "bracketsFlowDiagram",
        "what": "Como aproveitar os 4 módulos visuais durante intervalos e mudanças de fase para que a tua transmissão esteja sempre viva e informativa.",
        "controls": [
          {
            "name": "👥 Pré-Direto → Lista de Inscritos (/brackets?mode=entrants)",
            "desc": "Antes do início das Pools, mostra a lista completa de TODOS os jogadores registados (32, 64, 256+) com deslocação automática suave por GPU enquanto os comentadores falam dos favoritos e dos Seeds."
          },
          {
            "name": "📊 Durante as Pools → Pools e Árvore de Pool (/brackets?mode=pools-groups)",
            "desc": "Mostra todas as tabelas Round Robin ou grupos de Eliminação lado a lado, ou amplia uma única Árvore de Pool. Em Brackets, usa o 🛡️ Modo Rascunho para rever atualizações em privado e clica em 🚀 Enviar para OBS apenas quando estiver tudo pronto."
          },
          {
            "name": "⚔️ Antes de Cada Set → VS Splash 1v1 (/vs.html)",
            "desc": "Apresenta o cartão de confronto 1v1 em ecrã inteiro com retratos das personagens (ou fotografias personalizadas carregadas!), bandeiras, patrocinadores e histórico de confronto direto (Head-to-Head) enquanto os jogadores ligam os comandos."
          },
          {
            "name": "🧩 Entrada no Top 8 → Matchups 2×2 (/vs.html?mode=matchup-2x2)",
            "desc": "Clica em «Matchups 2×2» no VS Splash e prime «🧩 Obter Top 8» para exibir os 4 Sets inaugurais do Top 8 (Winners Semis + Losers R1 = 8 jogadores!) num único ecrã épico de antecipação."
          },
          {
            "name": "🏆 Entre Sets de Top 16 / Top 8 → Bracket em Direto (/brackets)",
            "desc": "Clica em «🔄 Sincronizar Dados» → «✓ Aplicar Top 8 / Top 16» → «🚀 Enviar para OBS» para os espectadores acompanharem o Bracket atualizado após cada eliminação. Os Brackets de repescagem (Redemption) são filtrados automaticamente!"
          },
          {
            "name": "📋 Ponto de Situação → Classificação (/brackets?mode=top16-table)",
            "desc": "Exibe a classificação atual do Top 8/16/32/64 com uma etiqueta automática «CLASSIFICAÇÃO PROVISÓRIA» enquanto o evento decorre e «CLASSIFICAÇÃO FINAL OFICIAL» quando termina."
          }
        ]
      },
      {
        "id": "wf-team-battle",
        "icon": "🛡️",
        "shortTitle": "5. Guia de Team Battle",
        "title": "Fase 5 — Organizar uma Team Battle / Crew Battle (Zero Confusão)",
        "badge": "TEMPO REAL · 1 CLIQUE",
        "what": "Guia completo e direto para gerir duelos País vs País, Região vs Região, Clube vs Clube ou Crew Battles 5v5 em Scorebars e VS Splash em tempo real.",
        "steps": [
          "1. Ativa a Team Battle: dentro de Scorebars → Controlo de Ronda, assinala «🛡️ Marcador Team Battle». A placa coletiva das equipas aparece de imediato no OBS (em baixo ao centro por predefinição, para nunca tapar as barras de vida!).",
          "2. Configura ambas as equipas (uma só vez): clica no separador «🛡️ Equipas». Introduz o Título do Evento e «Primeiro a quantas vitórias?» (ex.: 5). Para a Equipa A e a Equipa B define Nome, Tag Curta, Bandeira de País/Região ou Logótipo Personalizado e 2 Cores.",
          "3. Adiciona jogadores depressa: escreve manualmente OU muda para «📋 Base de Dados de Jogadores» (filtra por Região/País em 1 clique e prime + Adicionar!). Clica em «▶ Jogar» no primeiro jogador a entrar em ação.",
          "4. Conhece os ÚNICOS dois controlos de pontuação (nunca os confundas!):\n   • BOTÕES COLORIDOS GRANDES «+1 ESP» / «+1 FRA» (barra superior de Team Battle OU dentro do Controlo de Ronda) = PONTUAÇÃO DA EQUIPA (pontos coletivos). Enganaste-te? Clica em «−1».\n   • BOTÕES GRANDES LARANJA/ROXO «+1 PONTO P1» / «+1 PONTO P2» (painel normal da Scorebar abaixo) = SET FT INDIVIDUAL que está a decorrer nesse momento.",
          "5. Quando um jogador vencer o seu FT: clica simplesmente em «+1 ESP» (ou «+1 FRA»)! Essa equipa recebe +1 ponto em direto no OBS, o Match fica registado no Histórico e o FT individual volta automaticamente a 0–0.",
          "6. Faz entrar o jogador seguinte: clica no botão «⏭» mesmo ao lado do menu pendente do jogador ativo (ou escolhe qualquer membro na lista). O nome, patrocinador, bandeiras e personagem carregam de imediato na Scorebar!",
          "7. Entre Matches no VS Splash: muda o VS Splash para «🛡️ Team Battle» para mostrar «📋 Vista Geral» (equipas completas e quem venceu/perdeu) ou «⚔️ Match Ativo» (destaque 1v1) com Fundos Animados de Bandeiras de Equipa e exportação PNG 1920×1080 em 1 clique!"
        ],
        "tips": [
          "Queres mudar o sítio onde a placa de Team Battle aparece no ecrã? Abre o separador inferior «🛡️ Marcador Team Battle» → escolhe qualquer um dos 6 esquemas e clica numa das 9 zonas do ecrã (ou arrasta-a diretamente na pré-visualização com o rato!)."
        ]
      },
      {
        "id": "wf-closing",
        "icon": "🏅",
        "shortTitle": "6. PNG Top 8 e Limpeza",
        "title": "Fase 6 — Fecho da Grand Final, PNG Top 8 / Campeão para Redes e Reposição Limpa",
        "badge": "PÓS-DIRETO",
        "diagram": "resultsFormatsDiagram",
        "what": "Como fechar a tua transmissão ao nível de um grande torneio — mostra o Top 8 e o Destaque do Campeão em direto no OBS, exporta PNGs instantâneos para X/Instagram, guarda o histórico de Matches e faz uma reposição limpa para o evento seguinte.",
        "steps": [
          "1. Sincronização Final: assim que a Grand Final for reportada, clica uma última vez em «🔄 Sincronizar Dados» para a classificação passar de PROVISÓRIA a FINAL OFICIAL.",
          "2. Carrega os Resultados Finais: abre o separador Resultados e clica em «✓ Aplicar Classificação» — do 1.º ao 8.º lugar (ou 12.º) preenchem-se automaticamente com tags, países, regiões e personagens, sem alterar o teu design visual.",
          "3. Mostra em Direto no OBS: corta para a tua cena de Resultados (/top8) em 16:9 para celebrar o Top 8 — ou muda para um dos 6 designs dedicados «👑 1 Jogador / Destaque de Campeão» para celebrar o vencedor!",
          "4. Exporta Gráficos para Redes em 10 segundos: arrasta qualquer retrato de personagem para o enquadrar perfeitamente, muda o formato para 4:5 (1080×1350 para X/Instagram), 1:1 (Quadrado) ou 9:16 (Stories/Reels) e clica em «⬇ Exportar PNG»!",
          "5. (Opcional) Exporta o Histórico de Matches: em Torneios → Histórico, exporta o registo completo em CSV/JSON de cada Match jogado em transmissão.",
          "6. Reposição Limpa para o Próximo Evento: clica em «🧹 Limpar Torneio» → «Limpar Torneio Completamente (Recomendado)» para remover jogadores antigos, Brackets, Pools e logótipos automáticos, ao mesmo tempo que preserva 100% dos teus designs, presets guardados, SFX e Base de Dados de Jogadores!"
        ],
        "checklist": [
          {
            "id": "wf_srv",
            "label": "Pré-Direto: Start_Scorebar.bat em execução + cenas 1920×1080 prontas no OBS (Desligar quando oculta DESMARCADA)"
          },
          {
            "id": "wf_packs",
            "label": "Pré-Direto: Design do jogo escolhido + Pack de Personagens transferido offline + Áudio SFX testado"
          },
          {
            "id": "wf_sync",
            "label": "Pré-Direto: Start.gg / Challonge ligado e carregado uma vez (ou Base de Dados de Jogadores / Equipas de Team Battle prontas)"
          },
          {
            "id": "wf_live",
            "label": "Em Direto: Cortar sempre no OBS para VS Splash / Brackets ANTES de carregar os jogadores do Match seguinte"
          },
          {
            "id": "wf_close",
            "label": "Pós-Direto: Classificação Final aplicada, PNG do Top 8 / Campeão exportado e Limpeza de Torneio executada"
          }
        ]
      }
    ]
  },
  {
    "id": "obs",
    "icon": "🚀",
    "shortTitle": "Configuração OBS Studio",
    "badge": "COMEÇA AQUI · OBS STUDIO",
    "title": "Integração com o OBS Studio e Início Rápido",
    "summary": "Guia visual passo a passo para adicionar os 5 overlays do FGC Open Scorebars ao OBS Studio em 1920×1080, configurar transições de cena sem cintilação, integrar o Painel de Controlo como Painel do OBS e seguir a lista de verificação para o dia do torneio.",
    "topics": [
      {
        "id": "obs-browser-source",
        "icon": "🌐",
        "shortTitle": "Adicionar Fontes de Navegador",
        "title": "Passo 1 — Adicionar Fontes de Navegador no OBS Studio (1920×1080)",
        "badge": "ESSENCIAL",
        "diagram": "obsBrowserProps",
        "what": "Cada módulo do FGC Open Scorebars gera uma página web transparente de 1920×1080 servida localmente a partir do teu PC (http://localhost:8787). O OBS carrega-as através de Fontes de Navegador.",
        "purpose": "Liga os gráficos da tua transmissão em direto ao Painel de Controlo em tempo real, sem latência na nuvem, sem fundo verde nem chroma key e com independência total mesmo que feches o separador do painel.",
        "steps": [
          "Inicia o servidor local com Start_Scorebar.bat (mantém a janela do terminal aberta durante toda a transmissão).",
          "No OBS Studio, seleciona a tua cena de Gameplay, clica em «+» em Fontes → Navegador e dá-lhe o nome «FGC Scorebar».",
          "Cola http://localhost:8787/ no campo URL e define a Largura para 1920 e a Altura para 1080.",
          "Assinala «Controlar áudio via OBS» se quiseres ter os controlos de volume dos SFX dentro do Misturador de Áudio do OBS.",
          "Deixa «Desligar fonte quando não estiver visível» DESMARCADA para que as transições de cena sejam instantâneas e sem cintilação.",
          "Coloca a fonte da Scorebar ACIMA da tua fonte de Consola / Captura de Jogo e clica em OK."
        ],
        "urls": [
          {
            "label": "1. Scorebar + Barra de Evento + Comentadores",
            "path": "/",
            "note": "Coloca acima da Captura de Jogo (1920×1080)"
          },
          {
            "label": "2. VS Splash (1v1, Matchups 2×2 e Team Battle)",
            "path": "/vs.html",
            "note": "Fixa um modo específico com ?mode=1v1, ?mode=matchup-2x2 ou ?mode=team-battle"
          },
          {
            "label": "3. Brackets, Pools, Classificação e Lista de Inscritos",
            "path": "/brackets",
            "note": "Fixa cenas com ?mode=top8-de, ?mode=pools-groups, ?mode=top16-table ou ?mode=entrants"
          },
          {
            "label": "4. Resultados Finais (Gráfico Top 8 / Top 12)",
            "path": "/top8",
            "note": "1920×1080 para transmissão 16:9 (exportação 4:5 através do botão PNG)"
          },
          {
            "label": "5. Hub Dedicado de Áudio e SFX (Opcional)",
            "path": "/audio.html",
            "note": "Um único canal no Misturador do OBS para todas as cenas com o encaminhamento = Hub Dedicado"
          }
        ],
        "tips": [
          "Usa o botão «📋 URL» no VS Splash ou em Brackets para copiar um URL fixado num modo específico (ex.: /brackets?mode=entrants) e construir cenas dedicadas no OBS.",
          "Todos os overlays escutam /api/state através de Server-Sent Events (SSE) — as alterações propagam-se em milissegundos."
        ],
        "warnings": [
          "Nunca definas Largura/Altura inferiores a 1920×1080 nas propriedades da Fonte de Navegador — se a tua resolução base for 720p, mantém a fonte em 1920×1080 e prime Ctrl+F no OBS para a ajustar ao ecrã com nitidez.",
          "Se usares uma transição Stinger no OBS, define o Atraso de Entrada (ms) correspondente em Scorebars → Style Studio → FX e Entrada, para que a Scorebar entre animada logo após a tua Stinger desaparecer."
        ]
      },
      {
        "id": "obs-scenes-dock",
        "icon": "📺",
        "shortTitle": "Cenas, Painel e Atalhos",
        "title": "Passo 2 — Cenas Recomendadas no OBS, Painel Personalizado e Atalhos",
        "diagram": "obsSceneStack",
        "what": "Um fluxo de trabalho multicena no OBS aliado ao Painel de Navegador Personalizado integrado, para poderes operar pontuações, ecrãs VS, Brackets e filas de torneio diretamente dentro do OBS Studio.",
        "purpose": "Elimina a necessidade de alternar janelas com Alt+Tab durante Sets em direto e permite-te passar com fluidez de Gameplay → VS Splash → Bracket/Pools → Resultados com animações de entrada de qualidade televisiva.",
        "steps": [
          "No menu superior do OBS Studio, abre Painéis → Painéis de Navegador Personalizados.",
          "Para um painel de operação ultracompacto em direto dentro do OBS, cria um painel chamado «FGC Live Dock» com o URL http://localhost:8787/dock.html — personaliza que secções aparecem (Pontuações, Menu de Jogadores, @Handle, Bandeiras de País + Região, Fila de Torneio e Reproduzir/Pausar/Avançar do Carrossel de Brackets) em Scorebars → OBS & LAN.",
          "Para teres o editor visual completo dentro do OBS, adiciona http://localhost:8787/panel.html (em larguras estreitas, a barra lateral de Designs recolhe automaticamente para um separador).",
          "Em alternativa, abre o Painel de Controlo ou o OBS Live Dock a partir de um telemóvel ou tablet com o código QR em Scorebars → OBS & LAN."
        ],
        "controls": [
          {
            "name": "Alt + 1 / Alt + Shift + 1",
            "desc": "+1 / -1 Ponto para o Jogador 1 (com o painel focado)"
          },
          {
            "name": "Alt + 2 / Alt + Shift + 2",
            "desc": "+1 / -1 Ponto para o Jogador 2"
          },
          {
            "name": "Alt + S",
            "desc": "Trocar Lados P1 ⇄ P2 (nomes, patrocinadores, bandeiras, personagens e pontuações)"
          },
          {
            "name": "Alt + R",
            "desc": "Repor Pontuações do Match para 0 - 0"
          },
          {
            "name": "Alt + H",
            "desc": "Mostrar / Ocultar suavemente o overlay da Scorebar no OBS"
          },
          {
            "name": "Alt + E",
            "desc": "Repetir a coreografia de entrada em direto no OBS"
          }
        ],
        "urls": [
          {
            "label": "URL do OBS Live Dock Compacto (Recomendado)",
            "path": "/dock.html",
            "note": "Configurável em OBS & LAN · Fila, Bandeiras, Jogadores e Carrossel"
          },
          {
            "label": "URL do Painel de Controlo Completo",
            "path": "/panel.html",
            "note": "OBS → Painéis → Painéis de Navegador Personalizados"
          }
        ],
        "checklist": [
          {
            "id": "server",
            "label": "Start_Scorebar.bat está em execução e o indicador superior mostra «Servidor Local OK»"
          },
          {
            "id": "sources",
            "label": "Scorebar (/), VS (/vs.html), Brackets (/brackets) e Resultados (/top8) adicionados no OBS em 1920×1080"
          },
          {
            "id": "shutdown",
            "label": "«Desligar fonte quando não estiver visível» está DESMARCADA em todas as Fontes de Navegador"
          },
          {
            "id": "audio",
            "label": "Modo de encaminhamento de áudio escolhido em Áudio e SFX e testado com «🔊 Testar e Desbloquear Áudio»"
          },
          {
            "id": "packs",
            "label": "Pack de Personagens do jogo ativo transferido offline em VS Splash → Style Studio → Packs"
          },
          {
            "id": "trn",
            "label": "Start.gg / Challonge ligado, Sincronizar Dados verificado e «🚀 Carregar nos Overlays» testado"
          }
        ]
      }
    ]
  },
  {
    "id": "scorebars",
    "icon": "🎛",
    "shortTitle": "Scorebars",
    "badge": "SEPARADOR 1 · HUD DE MATCH EM DIRETO",
    "title": "Scorebars — Guia Completo de Transmissão",
    "summary": "Domina os 108 designs de Scorebar em 10 famílias de jogos de luta (incluindo Tekken 8, SF6, 2XKO, Fatal Fury: CotW, Smash, Avatar, MK1, DBFZ, UMvC3 e GGST), o Ajuste Automático Universal para Nomes Longos, os Packs Rápidos de Jogo e Personagens, a alternância Bandeira ↔ Logótipo de Equipa/Patrocinador, a placa em tempo real de Team Battle, o Style Studio, a Exportação/Importação JSON de Os Meus Presets, Áudio e SFX e o OBS Live Dock/LAN.",
    "topics": [
      {
        "id": "sb-designs",
        "icon": "🎨",
        "shortTitle": "Designs de Scorebar",
        "title": "Biblioteca de Designs de Scorebar (108 Designs · 10 Perfis de Jogo + 🎨 Personalizados)",
        "what": "Uma biblioteca lateral com deslocação à direita que reúne 108 Scorebars de transmissão calibradas para o HUD de Tekken 8, Street Fighter 6, 2XKO, Fatal Fury: CotW, Super Smash Bros. Ultimate, Avatar Legends, Mortal Kombat 1, Dragon Ball FighterZ, Ultimate Marvel vs. Capcom 3 e Guilty Gear -Strive- — além das tuas próprias Scorebars Personalizadas criadas no Overlay Studio. Todos os designs incluem Ajuste Automático para Nomes Longos, para que tags e patrocinadores extensos nunca fiquem cortados com «...».",
        "purpose": "Permite-te corresponder com precisão à geometria das barras de vida e à energia visual do jogo em transmissão com um único clique, sem alinhar caixas manualmente sobre as barras de vida.",
        "steps": [
          "Usa o menu pendente de Jogo (Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, Universal) ou escreve palavras-chave na caixa de Pesquisa.",
          "Filtra com as etiquetas de categoria: Todos, 🎨 Personalizados, ★ Os Meus Presets, 👤 1v1, 👥 2v2 / Doubles, ⚡ Lâminas, Personagens ou Minimal.",
          "Clica em qualquer cartão de design integrado ou Personalizado para aplicar de imediato o esquema de fábrica, a tipografia e as cores tanto na Pré-visualização como no OBS (voltar a clicar num cartão ativo restaura de forma limpa a sua base guardada).",
          "Recolhe a barra lateral com «✕» em ecrãs pequenos ou Painéis do OBS — esta passa automaticamente para um separador «🎨 Designs»."
        ],
        "modifies": "Altera state.theme e aplica as predefinições de fábrica do design (geometria, perfil de HUD, cores base, tipos de letra e modo de disposição 1v1 vs 2v2). Nunca apaga nomes de jogadores nem pontuações.",
        "when": "Exemplo: Ao mudares de Tekken 8 Singles para 2XKO Duos — seleciona «2XKO» e filtra por «👥 2v2 / Doubles» para os espaços de parceiro e a folga para barras de vida duplas se ativarem automaticamente.",
        "tips": [
          "Escolhe designs de «Personagens» quando quiseres retratos de personagens integrados no HUD; escolhe «Minimal» quando o jogo já tiver um HUD superior muito preenchido.",
          "Antes de experimentares um design oficial novo após personalizações profundas, clica em «💾 Guardar» no topo da barra lateral para manteres o teu visual em ★ Os Meus Presets."
        ]
      },
      {
        "id": "sb-preview",
        "icon": "👁️",
        "shortTitle": "Pré-visualização em Direto",
        "title": "Pré-visualização Interativa e Controlos Diretos no Ecrã",
        "what": "Um monitor de transmissão 16:9 em direto que incorpora index.html?preview=1 sobre capturas reais de gameplay selecionáveis (Tekken 8, SF6, 2XKO, Smash, etc.) para validares o alinhamento com o HUD antes de entrar em direto.",
        "purpose": "Permite-te clicar em qualquer elemento da Scorebar para saltar logo para os seus controlos, ou arrastar e redimensionar asas, placa central, Barra de Evento e Comentadores diretamente no ecrã.",
        "controls": [
          {
            "name": "Seletor de fundo (Tekken 8 / SF6 / ...)",
            "desc": "Imagem de simulação de gameplay exclusiva do painel, atrás da Scorebar transparente, para confirmar a folga das barras de vida (nunca aparece no OBS!)."
          },
          {
            "name": "🎯 Editar",
            "desc": "Ativa a inspeção por clique: ao clicares em P1, P2, Ronda, Bandeiras, Barra de Evento ou Comentadores, abre-se logo o respetivo painel ou separador do Style Studio."
          },
          {
            "name": "✋ Arrastar",
            "desc": "Permite-te arrastar grupos inteiros (Asa P1, Asa P2, Centro, Barra de Evento, Comentadores) diretamente no palco 16:9 — funciona da mesma forma tanto nos presets integrados como nas Scorebars Personalizadas! Faz duplo clique em qualquer grupo para repor em (0, 0)."
          },
          {
            "name": "⇄ Espelhar",
            "desc": "Espelha de forma simétrica os arrastos horizontais e larguras de P1 e P2 para que ambos os lados fiquem perfeitamente equilibrados."
          },
          {
            "name": "↺ (Repor Posições)",
            "desc": "Repõe os deslocamentos arrastados e as larguras personalizadas para a disposição de fábrica do design ativo."
          },
          {
            "name": "📐 Guias e 🔍 HUD",
            "desc": "Guias desenha réguas de alinhamento de margem segura de transmissão; HUD amplia e recorta o monitor diretamente sobre a Scorebar superior."
          },
          {
            "name": "📌 Fixar e ⬇ PNG",
            "desc": "Fixar mantém a pré-visualização fixa no topo enquanto percorres os controlos; ⬇ PNG exporta uma captura PNG transparente em 1920×1080."
          }
        ],
        "modifies": "As edições na pré-visualização da Scorebar (pontuações, nomes, Style Studio, deslocamentos arrastados) sincronizam de imediato com /api/state e com a tua fonte de Scorebar em direto no OBS. O fundo de simulação, Guias, zoom HUD e Fixar são apenas auxiliares locais do painel.",
        "when": "Usa antes de entrar em direto para calibrar a Scorebar sobre a captura exata do teu jogo e alterna «👁 Overlay ON/OFF» na barra superior se quiseres ocultar o overlay no OBS enquanto reposicionas elementos."
      },
      {
        "id": "sb-style-colors",
        "icon": "🎨",
        "shortTitle": "Estilo: Cores e Superfície",
        "title": "Style Studio — Cores e Superfície",
        "badge": "STYLE STUDIO",
        "what": "O motor visual de superfície e paleta de Scorebars: controla o material da superfície, o ângulo de gradiente, o desfoque/opacidade de vidro e as cores individuais de Superfície da Placa, P1, P2, Centro, Texto e Patrocinadores.",
        "purpose": "Recria o visual de qualquer um dos 92 designs integrados — ou das tuas próprias Scorebars Personalizadas — para combinar com a identidade do teu torneio (azul-real e dourado, magenta ciber, vidro fosco claro, etc.) sem mexer em CSS.",
        "steps": [
          "Assinala «Ativar Cores e Superfície Personalizadas» para que a tua paleta personalizada substitua as cores de fábrica do design ativo.",
          "Escolhe um modo de Superfície: Gradiente, Sólido, Vidro Fosco, Metálico ou Fundo do Tema (mantém o fundo original ao mesmo tempo que te deixa recolorir os destaques).",
          "Clica numa Paleta Rápida de Gradiente em 1 clique ou personaliza Cor A / Cor B, Ângulo (0°–360°), Desfoque de Vidro, Opacidade da Borda e Opacidade da Superfície.",
          "Afina os pares de cor de destaque de P1 e P2, as cores da Placa Central, o Texto do Nome e a cor da Tag de Patrocinador."
        ],
        "modifies": "Atualiza as variáveis de cor, gradiente, vidro e opacidade em state.style em todas as asas da Scorebar, na placa central e nas camadas de texto.",
        "tips": [
          "Usa «⇄ Inverter» na Superfície da Placa ou «⇄ Trocar Cores P1/P2» para inverter paletas rapidamente.",
          "Desmarcar «Ativar Cores e Superfície Personalizadas» restaura a paleta original do design de forma limpa, sem apagar as tuas escolhas de cor guardadas.",
          "A usar uma Scorebar Personalizada? A barra «🎨 Cores em Direto de Peças Personalizadas» permite-te colorir peças individuais de forma independente (mesmo por cima de uma paleta Gradiente/Sólida!), limpar peças isoladas com ✕ ou clicar em «💾 Guardar no Personalizado» para fixar o teu visual em direto de forma permanente!"
        ]
      },
      {
        "id": "sb-style-fonts",
        "icon": "🔤",
        "shortTitle": "Estilo: Tipos de Letra",
        "title": "Style Studio — Tipos de Letra e Tipos de Letra do PC",
        "badge": "STYLE STUDIO",
        "what": "Controla o Tipo de Letra de Nomes/Ronda, o Tipo de Letra dos Números de Pontuação, a Escala, o Espaçamento entre Letras, Maiúsculas, Itálico, Inclinação da Pontuação e Sombra de Texto, e permite-te carregar ou escolher tipos de letra locais do PC.",
        "purpose": "Garante que tags longas permanecem legíveis em transmissões 720p/1080p e permite aos torneios usar o seu tipo de letra oficial (.TTF/.OTF/.WOFF2) em Scorebars, VS Splash, Brackets e Resultados.",
        "steps": [
          "Escolhe tipos de letra distintos para Nomes e Pontuações e afina a Escala e o Espaçamento entre Letras.",
          "Alterna Maiúsculas, Itálico, Inclinação da Pontuação e profundidade da Sombra de Texto.",
          "Para adicionares o teu próprio tipo de letra: clica em «⬆ Carregar Tipo de Letra» (.ttf/.otf/.woff2) para o instalar em data/fonts/ (funciona automaticamente no OBS e em dispositivos LAN), ou usa «💻 Tipo de Letra Local do PC» para tipos de letra instalados no Windows."
        ],
        "modifies": "Tipo de Letra de Nomes, Escala, Espaçamento, Maiúsculas e Itálico alteram os Nomes dos Jogadores, Patrocinadores e etiquetas de Ronda. Tipo de Letra de Pontuação e Inclinação alteram os blocos numéricos de pontos. Os tipos de letra carregados do PC ficam disponíveis globalmente nos 4 estúdios visuais."
      },
      {
        "id": "sb-style-shape",
        "icon": "📐",
        "shortTitle": "Estilo: Forma e HUD",
        "title": "Style Studio — Forma, Geometria HUD, Placa Central, Bandeiras e Match Point",
        "badge": "STYLE STUDIO",
        "what": "Estúdio estrutural de precisão que controla a disposição global da Scorebar, a forma das asas, a inclinação das lâminas exteriores, a posição dos blocos de pontos, as dimensões e o estilo da placa central de ronda, 6 estilos de Integração de Bandeiras, o distintivo de Match Point e controlos de disposição dedicados a Smash.",
        "purpose": "Adapta qualquer Scorebar ao milímetro para encaixar em overlays personalizados, câmaras de jogadores ou diferentes HUDs de jogo.",
        "controls": [
          {
            "name": "Geometria Global do HUD",
            "desc": "Disposição, Forma, Lâmina exterior, Posição da pontuação, Contorno, Código ISO, Escala, Posição Y, Largura das alas, Separação central (aproxima/afasta do centro), Espessura vertical (altura real sem distorção de textos/bandeiras/círculos + escala proporcional e altura central associada opcionais), Deslocamento vertical das alas (Y), Inclinação e Opacidade."
          },
          {
            "name": "Estúdio da Placa Central",
            "desc": "Escala dedicada, Tamanho de Letra, Largura, Altura, Espaçamento Interno, Deslocamentos X/Y, Estilo, Raio, Borda, Brilho, Disposição e Cores Personalizadas do Centro."
          },
          {
            "name": "Estilos de Integração de Bandeiras (6 Modos)",
            "desc": "Alterna a forma como as bandeiras de país e região assentam na asa (ex.: distintivo limpo, corte a toda a altura, fundo esbatido) + Ajuste de Bandeira."
          },
          {
            "name": "Indicador de Match Point",
            "desc": "Escolhe o Estilo do distintivo, a Cor e a Etiqueta personalizada (ex.: MATCH POINT / GAME POINT) exibida automaticamente quando um jogador está a 1 ponto da vitória."
          },
          {
            "name": "Disposição Super Smash (designs de Smash)",
            "desc": "Posição da Bandeira, Modo de Logótipo e Posição de Informação ajustados para as placas inferiores/superiores de Super Smash Bros. Ultimate."
          }
        ],
        "modifies": "Modifica as propriedades geométricas CSS personalizadas e os indicadores de disposição em state.style e state.centerPlate para a Scorebar em direto."
      },
      {
        "id": "sb-style-flagfade",
        "icon": "🌊",
        "shortTitle": "Esbatimento e Logótipo de Equipa",
        "title": "Style Studio — Esbatimento de Bandeira e Alternância Bandeira ↔ Logótipo de Equipa / Patrocinador",
        "badge": "STYLE STUDIO · BANDEIRAS",
        "diagram": "flagSponsorCycleDiagram",
        "what": "Combina o editor em direto de Esbatimento de Bandeira (Flag Fade) para P1/P2 com o submenu recolhível «🏷️ Bandeira ↔ Logótipo de Equipa / Patrocinador» (DESATIVADO por predefinição), que alterna suavemente o espaço da bandeira do jogador com o logótipo local da sua equipa/patrocinador sempre que a sua Tag/Patrocinador corresponda a um logótipo em data/branding/.",
        "purpose": "Permite-te esculpir um esbatimento nítido da bandeira para máximo contraste do nome E exibir automaticamente logótipos de equipas dos jogadores (ex.: UYU, FaZe, Liquid) em perfeita sincronia entre P1/P2 e overlays — sem nunca mostrar espaços vazios nem ícones partidos.",
        "steps": [
          "Para o Esbatimento de Bandeira (Flag Fade): garante que o Estilo de Integração de Bandeiras (em Forma e HUD) usa um modo de Esbatimento e depois afina Direção do Esbatimento, Curva de Suavização, Zona Sólida, Desvanecimento, Zoom e Mistura de Cor no monitor em direto P1/P2.",
          "Para Bandeira ↔ Logótipo de Equipa/Patrocinador: abre o submenu recolhível «🏷️ Bandeira ↔ Logótipo de Equipa / Patrocinador» na base de Esbatimento de Bandeira (ou clica no atalho «🏷️ Bandeira ↔ Logótipo de Equipa» dentro de Controlo de Ronda → Bandeiras) e ativa o interruptor.",
          "Define o intervalo de alternância (2–30s, predefinição 5s) e o estilo de transição (✨ Transição Suave ou ⚡ Instantânea).",
          "Carrega um logótipo de equipa diretamente dentro do submenu: escreve a respetiva tag (ex.: UYU) e clica em «⬆ Carregar Logótipo de Equipa» (guardado em data/branding/team_uyu.png), ou coloca uyu.png / .webp / .svg / .jpg diretamente em data/branding/. Especificações recomendadas: PNG/WebP/SVG transparente, 256×256 a 512×512 px (bem recortado). Limites obrigatórios: 48×48 a 1024×1024 px e máximo de 1 MB.",
          "Usa «🎯 Enquadramento e Alinhamento do Logótipo» (Ajuste Conter / Preencher Rente, Margem Interna, Zoom, Deslocamento X/Y e Ângulo de Nivelamento — espelhado automaticamente entre P1 e P2) bem como «👁 Fixar Logótipo (Pré-visualização)» para alinhar o teu logótipo rente a qualquer lâmina da Scorebar sem perturbar o OBS!",
          "A correspondência inteligente de tags normaliza automaticamente [UYU], UYU |, uyu. e tags com vários patrocinadores como «Red Bull | UYU» (ignora tokens de 1 caráter e logótipos de torneio em cache event_*). Se nenhum logótipo corresponder ou se uma imagem falhar ao carregar, mantém-se discretamente na bandeira normal!"
        ],
        "modifies": "Guarda as máscaras de esbatimento de bandeira e as definições flagSponsor* (alternância, intervalo, transição, ajuste, zoom, X/Y, ângulo e margem) na Camada 2 em state.style (preservado no JSON de Os Meus Presets). Aplica-se em Scorebars (nativas, Smash e Overlays Personalizados), distintivos do VS Splash, distintivos de Brackets, pequenos distintivos de bandeira em Resultados (nunca substitui os grandes fundos decorativos de bandeira nos cartões!) e OBS Live Dock. As exportações PNG estáticas 1:1 fixam-se sempre de forma limpa na bandeira."
      },
      {
        "id": "sb-style-fx",
        "icon": "✨",
        "shortTitle": "Estilo: FX e Entrada",
        "title": "Style Studio — FX, Textura de Superfície, Pop de Pontuação e Entrada de Cena OBS",
        "badge": "STYLE STUDIO",
        "what": "Configura a coreografia automática de Entrada de Cena no OBS (animação, atraso e duração), Efeitos Visuais empilháveis (Brilho, Reflexo Metálico, Borda Animada), Texturas de Superfície e animações de Pop de Pontuação ao somar «+1 Ponto».",
        "purpose": "Dá acabamento televisivo à tua transmissão — sincroniza a entrada da Scorebar com transições Stinger do OBS e torna cada ponto visualmente marcante.",
        "controls": [
          {
            "name": "Zona de Transição de Cena",
            "desc": "Estilo da animação de entrada, Atraso de Entrada (ms — faz coincidir com o ponto de corte da tua Stinger no OBS!), duração e botão «▶ Testar Entrada»."
          },
          {
            "name": "Efeitos Visuais (Empilháveis)",
            "desc": "Intensidade de Brilho (Glow), varrimento de Reflexo Metálico animado e efeito de Borda Animada."
          },
          {
            "name": "Textura de Superfície",
            "desc": "Sobreposições subtis de carbono, grelha, meio-tom (halftone) ou linhas de varrimento sobre o material da placa."
          },
          {
            "name": "Animação Pop de Pontuação (+1 Ponto)",
            "desc": "Pop Elástico + Flash, Rotação 3D, Rolo Vertical, Onda de Choque ou Instantâneo + controlo deslizante de Duração e botão «▶ Testar»."
          }
        ],
        "warnings": [
          "Nem todos os 87 designs exibem cada textura ou efeito de borda da mesma forma — os designs ultraminimalistas ou de lâmina transparente mantêm propositadamente bordas subtis."
        ]
      },
      {
        "id": "sb-presets",
        "icon": "💾",
        "shortTitle": "Os Meus Presets e Packs",
        "title": "Os Meus Presets e Packs Combinados de Transmissão de Torneio",
        "what": "Duas ferramentas de presets interligadas: Scorebars → Style Studio → 💾 Os Meus Presets (para presets individuais de Scorebar + Exportação/Importação JSON) e a janela «📦 Os Meus Presets» no cabeçalho superior (para presets de módulo único E Packs Combinados de Transmissão que abrangem Scorebar, VS Splash, Brackets e Resultados).",
        "purpose": "Preserva as tuas cores personalizadas, tipos de letra, geometria, efeitos e posições arrastadas, para que possas mudar de torneio ou de jogo em 1 clique sem reconstruir nada.",
        "steps": [
          "Para guardar um estilo de Scorebar: abre Style Studio → 💾 Os Meus Presets (ou clica em «💾 Guardar» na barra lateral de Designs), escreve um nome e clica em «💾 Guardar Estilo Atual».",
          "Para guardar um Pack de Torneio completo: clica em «📦 Os Meus Presets» no cabeçalho superior, escolhe os módulos a incluir (Scorebar, VS, Brackets, Resultados), dá um nome ao pack e clica em «💾 Guardar Pack».",
          "Para partilhar ou fazer cópia de segurança: usa «⬇ Exportar JSON» e «⬆ Importar JSON» (disponíveis tanto em Style Studio → Os Meus Presets como na janela de Packs).",
          "Para carregar mais tarde: clica em qualquer cartão em «★ Os Meus Presets» na barra lateral ou dentro da janela. Carregar um preset NUNCA substitui nomes de jogadores em direto, pontuações nem resultados de Bracket."
        ],
        "warnings": [
          "Selecionar um design oficial na biblioteca de Designs substitui as tuas personalizações visuais não guardadas pelas predefinições desse design — guarda sempre primeiro em Os Meus Presets se quiseres conservar os teus ajustes.",
          "A mudança de nome direta num preset ainda não está implementada: para renomear um preset, aplica-o, guarda-o com o novo nome e elimina a entrada antiga."
        ]
      },
      {
        "id": "sb-casters",
        "icon": "🎙",
        "shortTitle": "Comentadores e Evento",
        "title": "Estúdio de Comentadores e Barra de Evento (Rodapés / Lower Thirds)",
        "what": "Um separador operacional e de identidade dentro de Scorebars que apresenta uma Barra de Evento adaptativa (Título do Torneio, Subtítulo, Rodapé Informativo/Ticker e Logótipo do Evento) e uma placa de Comentadores (até 3 comentadores com Nome, @Handle e Função) dentro da mesma Fonte de Navegador «/» do OBS.",
        "purpose": "Exibe a identidade do evento e os créditos dos comentadores com limpeza, com lógica automática para evitar sobreposições, para que a Barra de Evento e os Comentadores nunca colidam entre si nem com Scorebars inferiores de Smash.",
        "steps": [
          "Alterna a visibilidade da Barra de Evento e/ou dos Comentadores com os interruptores superiores (ou as caixas «Barra Inferior» / «Comentadores» no Painel de Match).",
          "Preenche Título do Evento, Subtítulo e Ticker, e escolhe ou sincroniza automaticamente o Logótipo do Evento através de «🎨 Escolher Logótipo» (Estúdio de Logótipo do Evento).",
          "Introduz até 3 Comentadores (Nome, @Handle, Função), escolhe o separador e o ícone de microfone e clica em «Testar Ambos» para pré-visualizar as transições de entrada."
        ],
        "modifies": "Atualiza state.eventBar e state.commentators renderizados em index.html (Fonte de Navegador da Scorebar)."
      },
      {
        "id": "sb-audio-sfx",
        "icon": "🔊",
        "shortTitle": "Áudio e SFX",
        "title": "Motor de Áudio de Transmissão e SFX Personalizados (Seguro para OBS)",
        "diagram": "audioRoutingDiagram",
        "what": "Um motor completo de som para transmissões, sem dependências externas, com 16 SFX integrados de jogos de luta, carregamento de ficheiros de áudio personalizados (MP3/WAV/OGG/M4A/WEBM até 6 MB em data/sfx/), 8 acionadores automáticos de eventos, Mesa de Sons em direto, 5 Packs de Som em um clique, substituições por preset e SFX de assinatura por jogador.",
        "purpose": "Dispara efeitos sonoros nítidos ao atualizar pontos, em Match Point, Vitória, mudanças de Ronda, VS Splash e revelação de Resultados, com deduplicação rigorosa no servidor para que o OBS nunca reproduza eco duplo nem sons fantasma ao recarregar.",
        "controls": [
          {
            "name": "Áudio Principal e Encaminhamento",
            "desc": "Ativar SFX, Silenciar em Direto, Volume Principal, Silenciar nas Pré-visualizações do Painel, Intervalo Antispam (ms) e 3 Modos de Encaminhamento no OBS (Inteligente por Overlay / Fonte Única / Hub Dedicado /audio.html)."
          },
          {
            "name": "Mesa de Sons Rápida em Direto",
            "desc": "Clica em qualquer botão para disparar em direto no OBS; faz Shift+Click para ouvir localmente no teu navegador sem tocar na transmissão."
          },
          {
            "name": "8 Acionadores Automáticos de Eventos",
            "desc": "Ponto Marcado, Anular/Repor Pontuação, Match Point, Início de Match, Vitória, Mudança de Ronda, VS Splash e Revelação de Resultados — cada um com ▶ pré-audição local e 📡 teste em direto no OBS."
          },
          {
            "name": "Biblioteca de SFX Personalizados",
            "desc": "Arrasta e larga ou carrega clipes de áudio personalizados guardados de forma persistente em data/sfx/."
          },
          {
            "name": "Prioridade por Preset e por Jogador",
            "desc": "Associa packs de som personalizados a presets específicos da Scorebar ou a jogadores individuais. Ordem de prioridade: Nome do Jogador > Posição P1/P2 > Preset Ativo > Global."
          }
        ],
        "warnings": [
          "Política de reprodução automática do navegador: clica uma vez em «🔊 Testar e Desbloquear Áudio» se quiseres ouvir sons dentro do Painel de Controlo. No OBS Studio, ativa sempre «Controlar áudio via OBS» nas propriedades da Fonte de Navegador para o Misturador de Áudio do OBS receber o som.",
          "Se mantiveres Scorebar, VS e Resultados abertos em simultâneo e quiseres um único controlo de volume no misturador para todas as cenas, define o Encaminhamento para «Hub de Áudio Dedicado do OBS» e adiciona http://localhost:8787/audio.html."
        ]
      },
      {
        "id": "sb-players",
        "icon": "👥",
        "shortTitle": "Jogadores e Painel de Match",
        "title": "Painel de Match e Base de Dados de Jogadores Guardados",
        "what": "Os painéis de introdução de dados do Match em direto (P1 Esquerda, Controlo Central de Ronda, P2 Direita), além do separador Jogadores Guardados (#tab-players) e da Gaveta de Seleção de Match Sincronizado.",
        "purpose": "Separa a introdução manual rápida dos dados sincronizados de torneio, para que possas gerir tanto torneios locais casuais à mão como Matches sincronizados do Start.gg/Challonge em 1 clique.",
        "controls": [
          {
            "name": "Campos do Painel P1 / P2",
            "desc": "Patrocinador/Tag, Nome, Seletor Rápido de Jogador, 💾 Guardar na BD, Bandeira de País (252) + Região/Estado (3148) + 8 bandeiras vetoriais offline de Piratas e Memes, Bracket [W]/[L], menu pendente limpo de «Personagem» (sincronizado com o Jogo/Pack ativo), Fato/Variante, Seed #, Pronomes, @Handle em linha, carregamento de Avatar de Perfil, Pontuação +1/-1 e campos de Parceiro 2v2 nos designs Doubles."
          },
          {
            "name": "🎮 Barra Rápida de Jogo / Pack e Separador 📦 Packs de Personagens",
            "desc": "Logo abaixo do painel P1/P2 encontras uma barra de 1 clique de Jogo / Pack Ativo (visível tanto no Modo Simples como no Modo Completo) e um separador completo «📦 Packs de Personagens» (189+ jogos, Packs Personalizados, transferência offline e atribuição rápida a P1/P2). Mudar de jogo sincroniza automaticamente em Scorebars, VS Splash, Resultados e Brackets!"
          },
          {
            "name": "Controlo Central de Ronda e Interruptores de Visibilidade",
            "desc": "Etiqueta de Ronda, Formato (FT2/FT3/FT5/BO3/BO5), ⇄ Trocar Lados, ↺ Repor Pontuações, seletor de Stage de Smash, Modo de Bandeiras + atalho para Bandeira ↔ Logótipo de Equipa e caixas de visibilidade para Formato, Match Point, Personagens, Stocks, Variante, Seed, @Handle, Pronomes, Stage, Faixa de Metadados, Barra de Evento e Comentadores."
          },
          {
            "name": "Gaveta de Match Sincronizado + ⏮ Anterior / ⏭ Próximo",
            "desc": "Seletor visual em cartões de Matches (Stream / Em Aberto / Concluídos / Todos + Pesquisa) que carrega Sets diretamente do Start.gg, Challonge, Parry.gg ou Demo sem alterar os estilos visuais. ⏮ Anterior restaura o Set e a pontuação anteriores caso tenhas avançado por engano."
          },
          {
            "name": "Separador Jogadores (BD Guardada)",
            "desc": "Lista todos os jogadores guardados com 💾 ou importados de Torneios (data/players.json, até 400). Clica em P1 ou P2 para preencher manualmente. Ao carregar um combate do Start.gg, Challonge ou Parry.gg, o cruzamento é automático pelo nick (sem distinção de maiúsculas): os dados do torneio têm prioridade quando existem e a tua BD local preenche automaticamente os campos vazios (personagem, região ou avatar). O OBS Live Dock lê players.json apenas em modo de leitura e os SFX por jogador ficam guardados à parte em Áudio e SFX."
          }
        ],
        "modifies": "Altera state.p1, state.p2, state.round, state.format e os interruptores de exibição. As edições manuais são sempre permitidas mesmo quando existe um Set de torneio associado."
      },
      {
        "id": "sb-team-battle",
        "icon": "🛡️",
        "shortTitle": "Modo Team Battle",
        "title": "Modo Team Battle em Scorebars (Pontuação Coletiva + Individual)",
        "badge": "NOVO · MODO PARTILHADO",
        "what": "Um modo de competição de transmissão dedicado a batalhas país vs país, região vs região, clubes ou crews. Apresenta uma faixa de Pontuação Coletiva de Equipa em conjunto com a Scorebar de FT Individual ativa, através de um único conjunto de dados partilhado com o VS Splash.",
        "purpose": "Mantém a contagem geral de vitórias da equipa totalmente separada dos Sets do Match FT em curso — para nunca repores nem perderes a pontuação coletiva da equipa ao trocar de jogadores.",
        "steps": [
          "Dentro de CONTROLO DE RONDA, assinala 🛡️ Marcador Team Battle para ativar a Team Battle EM DIRETO em tempo real tanto na pré-visualização como no OBS — sem precisar de botão Publicar à parte! Desmarcar esta opção oculta a placa de forma limpa em tempo real e preserva todas as pontuações e o histórico da equipa.",
          "Logo abaixo do interruptor em CONTROLO DE RONDA, usa os botões diretos +1 / −1 para adicionar ou remover pontos da equipa em 1 clique, alterna o Match Point da Equipa A / Equipa B de forma independente nos modos Automático/Manual/Desligado ou clica em ⚙️ Editar Placa para saltar diretamente para a estilização.",
          "No separador inferior dedicado «🛡️ Marcador Team Battle», escolhe entre 6 Esquemas de Transmissão (Broadcast Dock, Lâminas Laterais, Pílula Compacta, Distintivos Divididos, Canto TV, Faixa Minimal), 3 modos de harmonia visual (Combinar com Scorebar Ativa / Tema Team Battle / Paleta Personalizada), um mapa de reposicionamento de 9 Zonas (3×3, predefinido em ⬇ Fundo Centro), arrasto direto com o rato na pré-visualização 16:9, Tipos de Letra do PC, cores e FX de Match Point — tudo com atualização em tempo real no OBS.",
          "Na barra superior de Team Battle, clica nos botões coloridos grandes +1 / −1 junto à pontuação de cada equipa para atribuir ou anular pontos de equipa no instante, escolhe quem está a jogar (ou clica em ⏭ Próximo) e continua a controlar os pontos do FT individual logo abaixo, no painel normal P1 / P2 da Scorebar, sem qualquer duplicação."
        ],
        "modifies": "As alterações guardam-se automaticamente em data/team-battle.json e transmitem-se EM DIRETO para as Fontes de Navegador da Scorebar e do VS Splash no OBS em tempo real."
      },
      {
        "id": "sb-obs-lan",
        "icon": "📡",
        "shortTitle": "OBS e Controlo Remoto LAN",
        "title": "OBS e Controlo Remoto LAN por Telemóvel / Tablet",
        "what": "Painel central que reúne os 5 URLs das Fontes de Navegador do OBS, o configurador personalizável do OBS Live Dock (/dock.html), os Atalhos de Teclado e um código QR offline automático que aponta para o endereço IP Wi-Fi/LAN local do teu PC (porta 8787).",
        "purpose": "Permite-te decidir exatamente o que aparece dentro do OBS Live Dock (Pontuações, Menu de Jogadores, @Handle, Bandeiras de País + Região, Fila de Torneio e controlos em direto do Carrossel de Brackets) e deixa um co-organizador gerir pontuações a partir de um telemóvel ou tablet na rede Wi-Fi local sem tocar no PC da transmissão.",
        "steps": [
          "Liga o teu telemóvel ou tablet exatamente ao mesmo router Wi-Fi / rede local do PC da transmissão.",
          "Abre Scorebars → 📡 OBS & LAN e lê o código QR (clica em «🔍 Ampliar QR» para o ler à distância).",
          "Se o teu PC tiver vários adaptadores de rede (VPNs como Radmin/Hamachi/WSL são ignoradas automaticamente), clica numa etiqueta de IP alternativo por baixo do QR, se necessário.",
          "Se o navegador do telemóvel exceder o tempo limite, clica em «🛡️ Copiar Correção de Firewall» e executa essa regra de uma linha no Windows PowerShell para abrir a porta TCP 8787 na tua rede local."
        ],
        "warnings": [
          "O Controlo Remoto LAN funciona estritamente na tua rede local (nunca envia os teus dados para a internet). Redes Wi-Fi públicas de recintos com «Isolamento AP / Isolamento de Clientes» ativo podem bloquear o tráfego entre dispositivos — usa um router local dedicado ou um ponto de acesso próprio em eventos presenciais."
        ]
      }
    ]
  },
  {
    "id": "vs",
    "icon": "⚔️",
    "shortTitle": "VS Splash",
    "badge": "SEPARADOR 2 · INTRO DE MATCH E GRELHA 2×2",
    "title": "VS Splash — Guia de Intro 1v1 e Matchups 2×2",
    "summary": "Cria ecrãs de introdução VS 1v1 de alto impacto e painéis de Matchups 2×2 para 4 Matches do Top 8 em 48 designs e mais de 240 jogos, com enquadramento por arrasto direto no ecrã, preservação independente do Style Studio entre 1v1 e 2×2 e exportação PNG em 1080p.",
    "topics": [
      {
        "id": "vs-concepts",
        "icon": "⚔️",
        "shortTitle": "1v1 vs Matchups 2×2",
        "title": "Conceitos Gerais: VS 1v1 vs Matchups 2×2 (Distinção Importante!)",
        "diagram": "vsModesDiagram",
        "what": "O VS Splash renderiza gráficos de confronto em ecrã inteiro 1920×1080 em /vs.html em dois modos distintos: ⚔️ VS 1v1 (apresentação dramática de um único Match entre P1 e P2) e 🧩 Matchups 2×2 (uma grelha 2×2 que exibe 4 Matches do Top 8 em simultâneo — 8 retratos de jogadores no total).",
        "purpose": "Usa VS 1v1 mesmo antes do início de um Match (ou nos intervalos como «A Seguir») e usa Matchups 2×2 para anunciar os confrontos inaugurais do Top 8, Quartos de Final ou Finais na transmissão e nas redes sociais.",
        "controls": [
          {
            "name": "🎮 Em Direto / ⏭ Fila / ✏️ Personalizado (1v1)",
            "desc": "Em Direto espelha o teu Match ativo na Scorebar; Fila mostra o Match seguinte escolhido na gaveta de Match VS Sincronizado sem alterar a Scorebar em direto; Personalizado deixa-te escrever qualquer confronto avulso manualmente."
          },
          {
            "name": "⚔️ Gaveta de Match VS Sincronizado",
            "desc": "Seletor visual de Matches com filtros (Stream / Em Aberto / Concluídos / Todos) e botões em 1 clique «⚔️ Enviar para VS» e «🧩 Aplicar Top 8 (2×2)»."
          }
        ],
        "warnings": [
          "Distinção importante: «Matchups 2×2» no VS Splash é um quadro de 4 Matches do Top 8 (4 cartões × 2 jogadores = 8 retratos), e NÃO um único ecrã VS de equipa 2v2. Para Matches de equipas 2v2 / Doubles, usa Scorebars → filtro «👥 2v2 / Doubles». Ainda não está implementado um modo dedicado de Equipas 2v2 para VS 1v1."
        ]
      },
      {
        "id": "vs-preview",
        "icon": "👁️",
        "shortTitle": "Pré-visualização e Arrasto Direto",
        "title": "Pré-visualização VS, Clique para Inspecionar, Arrasto Direto e Exportação PNG",
        "what": "Uma área interativa 16:9 que incorpora vs.html?preview=1 onde cada camada visual (Fundo, Moldura, Divisória, Emblema VS, Cabeçalho, Personagens P1/P2, Placas, Bandeiras, Logótipo do Evento e todos os 8 retratos de Matchups 2×2) pode ser clicada ou arrastada diretamente.",
        "purpose": "Acaba com as tentativas às cegas nos controlos deslizantes: arrasta o retrato de uma personagem diretamente até o rosto ficar bem enquadrado, roda a roda do rato para aplicar zoom no modo 2×2 ou clica no logótipo do evento para o trocar.",
        "steps": [
          "Mantém «🎯 Editar» e «✋ Arrastar» ativos na barra de ferramentas do VS.",
          "Clica em qualquer elemento na pré-visualização (ou usa os atalhos rápidos abaixo da área) para abrir o seu separador exato no Style Studio.",
          "Arrasta personagens, placas, emblema VS ou cabeçalho diretamente para a posição desejada.",
          "Clica em «⬇ PNG» para exportar um gráfico nítido de 1920×1080 para X/Twitter ou Discord, ou «📋 URL» para copiar o URL do OBS fixado no modo (/vs?mode=1v1 ou /vs?mode=matchup-2x2)."
        ],
        "modifies": "As edições atualizam state.vs de imediato e sincronizam em direto para /vs.html no OBS. Alterar o VS Splash NUNCA modifica os jogadores nem as pontuações da tua Scorebar em direto (exceto se clicares em «▶ Enviar para Scorebar em Direto» no modo Fila)."
      },
      {
        "id": "vs-2x2",
        "icon": "🧩",
        "shortTitle": "Painel 2×2 e Troca de Modo",
        "title": "Painel Matchups 2×2 e Adaptação Automática de Estilo 1v1 ↔ 2×2",
        "badge": "STYLE STUDIO",
        "what": "Um editor dedicado de painel Top 8 com 4 cartões dentro do Style Studio do VS, com predefinições de ronda (Abertura Top 8, Meio do Top 8, Painel das Finais ou 4 Espaços Personalizados do Bracket), cores personalizadas de cartões/faixas, seleção aleatória do plantel do jogo e enquadramento global + individual para os 8 retratos de personagens.",
        "purpose": "Permite-te montar painéis de Matchups Top 8 prontos para emissão em segundos, ao mesmo tempo que adapta automaticamente os controlos do Style Studio entre os modos 1v1 e 2×2 e preserva de forma independente as definições visuais de cada modo.",
        "steps": [
          "Clica em «🧩 Matchups 2×2» no canto superior esquerdo do VS Splash. A pré-visualização muda para o painel 2×2 e o Style Studio abre «🧩 Painel 2×2» automaticamente (esmaece os separadores exclusivos de 1v1, como Divisória e VS, Placas e Bandeiras e Personagens).",
          "Clica em «✓ Aplicar Top 8 Sincronizado» (ou «⚡ Bracket Demo») para preencher os 4 Matches a partir do teu torneio sem perder o enquadramento dos retratos.",
          "Escolhe a Predefinição de Ronda (Abertura, Meio do Top 8, Finais ou 4 Espaços Personalizados) e personaliza as cores de Cartão, Borda, Winners, Losers e VS.",
          "Arrasta qualquer um dos 8 retratos diretamente na pré-visualização (usa a roda do rato para zoom e duplo clique para repor) ou usa os controlos deslizantes Globais/Individuais.",
          "Quando voltares a clicar em «⚔️ VS 1v1», o teu design 1v1 anterior, fundo, moldura e separador ativo do Style Studio são restaurados automaticamente intactos!"
        ],
        "modifies": "Guarda a disposição, as cores e as posições dos 8 retratos do painel 2×2 em state.vs.matchup* e armazena perfis visuais separados por modo em state.vs.modeProfiles, para que editar Fundo/Moldura/Design em 2×2 nunca substitua o teu estilo 1v1."
      },
      {
        "id": "vs-style-studio",
        "icon": "✨",
        "shortTitle": "Style Studio VS (8 Separadores)",
        "title": "Style Studio do VS — Todas as Categorias Visuais Explicadas",
        "badge": "STYLE STUDIO",
        "what": "O centro unificado de personalização visual do VS Splash, organizado em 8 separadores contextuais: Fundo, Painel 2×2, Moldura, Divisória e VS, Placas e Bandeiras, Personagens, Cabeçalho e FX e Packs.",
        "purpose": "Dá-te controlo milimétrico sobre cada camada dos teus gráficos VS — desde fundos globais e faixas laterais animadas até à ordem interna das placas dos jogadores e ao zoom das personagens.",
        "controls": [
          {
            "name": "🖼️ Fundo (Partilhado 1v1 e 2×2)",
            "desc": "Modo de Fundo (Tema / Personalizado / Transparente), Substituição de Divisão (diagonal/vertical/chevron — 1v1), paleta P1/P2/Fundo/Destaque e Padrão de Fundo Animado (estilo, velocidade, direção, opacidade e escala)."
          },
          {
            "name": "🧩 Painel 2×2 (Apenas 2×2)",
            "desc": "Predefinições de 4 Matches do Top 8, 4 espaços personalizados, cores de cartões/colunas, raio, tonalidade de fundo, interruptores e enquadramento global + individual dos 8 retratos."
          },
          {
            "name": "✨ Moldura (Partilhado 1v1 e 2×2)",
            "desc": "Estilo de Moldura Exterior (dentes arcade, cantos ciber, dourado duplo, tubo néon, tinta manga, etc.), espessura, recuo, brilho e Faixas de Borda Estilizadas nos 4 Lados (Topo/Base/Esquerda/Direita com cor dupla P1/P2 e animação contínua)."
          },
          {
            "name": "⚡ Divisória e VS (Apenas 1v1)",
            "desc": "Linha Divisória Central Animada (fita em X, fluxo chevron, perigo, feixe de energia, relâmpago, inclinação, largura e velocidade) + Distintivo/Emblema Central VS (alado, diamante, hexágono, explosão banda desenhada, texto personalizado, escala, rotação e brilho)."
          },
          {
            "name": "🏷️ Placas e Bandeiras (Apenas 1v1)",
            "desc": "Superfície, cores, tamanho, inclinação e alinhamento das Placas de Jogador, reordenação interna de elementos (posições de Pontuação, Avatar e Bandeira), Estúdio de Bandeira no Fundo (funde bandeira de país/região dentro das placas) e modos de exibição de Bandeiras."
          },
          {
            "name": "🧑 Personagens (Apenas 1v1)",
            "desc": "Cartão de enquadramento 🌐 Ambas as Personagens (Global P1 + P2) (Zoom 50%–260% com predefinição de 150% + atalhos, Horizontal X Espelhado/Paralelo, Vertical Y, Inverter Ambas, Repor Enquadramento), modo Fotografia de Perfil do Jogador, movimento de repouso, profundidade de sombra, carregamento direto e Galeria de Imagem 1v1 Personalizada para P1/P2 e ajustes individuais de P1/P2."
          },
          {
            "name": "🏆 Cabeçalho e FX (Cabeçalho 1v1 · FX e Logótipo Partilhados)",
            "desc": "Estúdio Completo do Cabeçalho Superior (forma, alinhamento, ordem, distintivo de formato e cores), Animação e Velocidade de Entrada, FX Ambiente e Estúdio de Logótipo do Evento (predefinido em Fundo Centro para nunca sobrepor as placas dos jogadores)."
          },
          {
            "name": "📦 Packs e Packs Personalizados (240+ Jogos + Local)",
            "desc": "Transfere offline packs oficiais do StreamHelperAssets, carrega PNGs Personalizados individuais (para substituir retratos oficiais ou adicionar lutadores extra), Importa Pastas inteiras de imagens em lote com nomes editáveis e cria Packs Personalizados locais reutilizáveis no VS Splash 1v1, Matchups 2×2, Resultados e Scorebar."
          }
        ],
        "tips": [
          "As Imagens 1v1 Personalizadas carregadas em Personagens (P1 / P2) ficam guardadas em data/assets/_vs_custom/ e mantêm-se ao trocar de design VS — clica em ✕ em qualquer altura para regressar ao retrato da personagem do jogo ativo.",
          "Os Packs Personalizados funcionam 100% offline no VS Splash, Matchups 2×2, Resultados e Scorebar, sem alterar o StreamHelperAssets nem exigir ligação à internet."
        ]
      },
      {
        "id": "vs-career-history",
        "icon": "🏅",
        "shortTitle": "Palmarés e Histórico de Matches",
        "title": "VS Splash 1v1 — Palmarés de Carreira e Histórico de Matches do Torneio Atual",
        "badge": "START.GG PRO · OPCIONAL",
        "what": "Dois módulos opcionais independentes dentro do VS Splash 1v1 (ambos DESATIVADOS por predefinição para manter o ecrã limpo até os ativares): 🏅 Palmarés (classificações históricas em torneios com distintivos Ouro/Prata/Bronze e logótipos reais de eventos) e 📋 Histórico de Matches do Torneio Atual (Sets recentes V/D, pontuações, adversários e rondas do Bracket).",
        "purpose": "Acrescenta narrativa imediata de transmissão ao Top 8 e aos Matches em destaque ao obter perfis verificados de jogadores do Start.gg pelo Player ID real (com cache e associação manual de recurso), com adaptação limpa ao teu design VS ativo.",
        "steps": [
          "Abre VS Splash → Style Studio → «🏅 Palmarés e Histórico» (disponível no modo 1v1).",
          "Ativa «🏅 Mostrar Palmarés» e/ou «📋 Mostrar Histórico de Matches do Torneio» de forma independente.",
          "Clica em «🔄 Sincronizar Ambos os Jogadores» para obter resultados verificados do Start.gg e logótipos dos eventos (ou escolhe/associa manualmente um perfil de jogador por URL ou Player ID do Start.gg, ou adiciona entradas manuais ao palmarés).",
          "Personaliza a quantidade visível, a ordenação (Melhores Classificações vs Mais Recentes), cores, tipo de letra e raio, ou arrasta e reposiciona livremente ambos os painéis em X e Y (o botão Repor restaura a posição limpa predefinida).",
          "Para um ecrã comparativo dedicado em ecrã inteiro, muda o VS Splash para «📜 Histórico» (ou abre /vs.html?mode=history diretamente no OBS): colunas J1/J2 em espelho com a tua Scorebar ativa no topo ou cabeçalho VS minimalista, 4 estilos visuais e fundo transparente opcional (0%)."
        ],
        "tips": [
          "Os Sets incompletos nunca aparecem como resultados concluídos V/D, e os logótipos dos eventos ficam guardados em cache local para zero erros de CORS no OBS e nas exportações PNG.",
          "Usa a barra recolhível «🎞️ Modo Apresentação / Carrossel» logo abaixo da pré-visualização VS para rodar /vs.html automaticamente no OBS entre VS 1v1, Histórico (à espera do fim da deslocação), Matchups 2×2 e Team Battle."
        ]
      },
      {
        "id": "vs-team-battle",
        "icon": "🛡️",
        "shortTitle": "Modo Team Battle",
        "title": "Modo Team Battle no VS Splash — Guia Completo Passo a Passo",
        "badge": "3.º MODO VS · PARTILHADO",
        "what": "O 3.º modo nativo do VS Splash (a par de ⚔️ VS 1v1 e 🧩 Matchups 2×2), que partilha um único conjunto de dados de Team Battle em direto com Scorebars. Renderiza gráficos de ecrã inteiro 1920×1080 em duas vistas: 📋 Vista Geral (plantéis completos, bandeiras/logótipos e pontuação coletiva) e ⚔️ Match Ativo (o Match FT 1v1 em curso enquadrado no cabeçalho de Team Battle).",
        "purpose": "Permite-te organizar Team Espanha vs Team França, Andaluzia vs Estremadura ou duelos de Clubes/Crews sem esforço e sem confundir a Pontuação Coletiva da Equipa com a Pontuação Individual do Match FT, com adaptação automática de TODOS os 48 Designs VS existentes ou de 6 estilos dedicados de Team Battle.",
        "steps": [
          "Clica em «🛡️ Team Battle» na barra de modo superior esquerda do VS Splash. Alterna logo ao lado entre «📋 Vista Geral» (alinhamentos completos) e «⚔️ Match Ativo» (destaque 1v1 atual).",
          "Usa «🛡️ Equipas» para definir Nomes de Equipa, Abreviaturas, Tipos (Nacional/Regional/Clube/Crew), Bandeiras de País/Região, Logótipos Personalizados, Cores e Plantéis ilimitados ou desiguais (adicionados manualmente ou diretamente da tua Base de Dados de Jogadores).",
          "Usa «⚔ Pontuação» durante a transmissão em direto: clica nos botões coloridos grandes +1 / −1 junto à pontuação de cada equipa para adicionar ou remover pontos de equipa em 1 clique (atualiza tanto o VS Splash como a Scorebar no OBS em tempo real)!",
          "Enganaste-te? Clica em −1 junto à pontuação da equipa ou abre «📜 Histórico» para editar ou eliminar de forma limpa qualquer registo de Match individual.",
          "Clica diretamente em QUALQUER elemento na pré-visualização VS (Cabeçalho, Equipa A, Equipa B, Pontuação Coletiva, Cartões do Plantel, Centro VS, Fundo) ou usa os atalhos rápidos abaixo da pré-visualização para selecionar e saltar logo para o respetivo editor.",
          "Em «🎨 Design e Cores», clica em QUALQUER UM dos 48 Designs VS na barra lateral direita para o adaptar automaticamente a Team Battle, afina cada cor, forma, borda, padrão ou estilo de cartão e acompanha o OBS a atualizar em direto em tempo real!"
        ],
        "controls": [
          {
            "name": "⚔ Pontuação (Marcador Direto de Equipa)",
            "desc": "Botões diretos grandes +1 / −1 junto à pontuação de cada equipa (atualizam o OBS em direto em 1 clique!), seletor de jogador ativo numa única linha com botão ⏭ Próximo e uma linha compacta opcional de FT individual para o modo Match Ativo."
          },
          {
            "name": "🛡️ Equipas e Plantéis",
            "desc": "Título e regras da competição (Pontuação Alvo, FT Predefinido, Pontos/Vitória), identidade da Equipa A e Equipa B, seletor de bandeiras mundiais/regionais, carregamento de logótipo personalizado, cores primária/secundária e ferramentas para adicionar, editar, reordenar, substituir e eliminar jogadores + seletor da Base de Dados de Jogadores."
          },
          {
            "name": "📜 Histórico e Correção",
            "desc": "Registo automático de cada ponto atribuído com ✏️ Corrigir (recalcula a pontuação coletiva sem duplicados) e Eliminação em 2 cliques."
          },
          {
            "name": "🎨 Design e Cores (5 Subestúdios)",
            "desc": "🎨 Temas e Sincronização dos 48 Designs VS · 🏳️ Fundo Animado de Bandeiras de Equipa (5 disposições, Fade In/Out/Ambos e bandeiras/logótipos/imagens personalizadas independentes para Equipa A e B) · 📐 Escala Real de Cartões, Geometria e Arrasto Direto na Pré-visualização · 🔤 Tipografia Global e por Elemento com Tipos de Letra do PC (carregamento .TTF/.OTF + deteção local de tipos de letra do sistema) · 🔥 FX de Match Point e Presets Isolados de Team Battle."
          },
          {
            "name": "📸 Exportação PNG 1:1 Exata e OBS em Tempo Real",
            "desc": "Todas as alterações sincronizam EM DIRETO com o OBS em tempo real (sem botões de Publicar), e clicar em ⬇ Exportar PNG exporta a composição exata de Team Battle em 1920×1080."
          }
        ],
        "modifies": "Estado partilhado de Team Battle (data/team-battle.json) + overlays em direto da Scorebar e do VS Splash em tempo real.",
        "warnings": [
          "Botões coloridos grandes +1 / −1 = Pontuação da Equipa (coletiva). Em Scorebars, os botões normais P1 / P2 logo abaixo = Pontuação do Set FT individual!",
          "Tudo sincroniza em direto em tempo real entre Scorebars, Controlo de Ronda, VS Splash e OBS sem botões de Publicar."
        ]
      }
    ]
  },
  {
    "id": "brackets",
    "icon": "🌿",
    "shortTitle": "Brackets",
    "badge": "SEPARADOR 3 · BRACKET, POOLS, CLASSIFICAÇÃO E INSCRITOS",
    "title": "Brackets — Guia de Eliminação, Pools Round Robin, Classificação e Inscritos",
    "summary": "Compreende as estruturas competitivas (eliminação Top 8/16/32 vs Pools Round Robin vs Classificação vs Lista de Inscritos ilimitada), trabalha em segurança com os modos 🛡️ Rascunho vs ⚡ Em Direto no OBS e personaliza o visual dentro do Brackets Style Studio.",
    "topics": [
      {
        "id": "bk-concepts",
        "icon": "🧭",
        "shortTitle": "Conceitos e Rascunho/Direto",
        "title": "Conceitos Essenciais: Vistas, TBD, Progressões e Modo 🛡️ Rascunho vs ⚡ Em Direto",
        "diagram": "bracketsFlowDiagram",
        "what": "O módulo Brackets alimenta /brackets (1920×1080) com 4 vistas de transmissão distintas: 🏆 Bracket (eliminação Top 8 / 16 / 32), 📊 Pools (vista geral de Todas as Pools + Pool Única em destaque), 📋 Classificação (tabela Top 8–64) e 👥 Inscritos (Lista de Inscritos ilimitada do torneio).",
        "purpose": "Distingue os formatos reais de torneio em vez de forçar tudo numa única árvore e permite-te decidir se os cliques de pré-visualização ficam privados (🛡️ Rascunho) ou se atualizam o OBS de imediato (⚡ Em Direto).",
        "controls": [
          {
            "name": "Seletor 🛡️ Rascunho vs ⚡ Em Direto",
            "desc": "Modo Rascunho (ao estilo OBS Studio): pré-visualiza vistas, cortes e pools localmente sem tocar no OBS em direto até clicares em «🚀 Enviar [Vista] para o OBS» (ou em «↺ Em Direto» para reverter). Modo Em Direto: cada clique atualiza o OBS de imediato."
          },
          {
            "name": "● Auto 15s Sincronização em Tempo Real",
            "desc": "Clica no discreto botão «● Auto 15s / ○ Auto OFF» na barra superior de sincronização para atualizar automaticamente no OBS em direto os resultados de combates terminados E os novos inscritos a cada 15 s, sem cintilação e com proteção para transmissões multitorneio."
          },
          {
            "name": "🎮 Sincronização de Jogo em 4 Vias e Emblema",
            "desc": "Escolhe um jogo em Brackets (ou deixa que a Sincronização Automática de Jogo do Torneio o detete) para manter sincronizados o emblema da barra de Brackets e os packs de personagens de Scorebar/VS/Palmarés nos 4 overlays."
          },
          {
            "name": "↻ Sincronizar Todas as Vistas",
            "desc": "Atualiza TODAS as 4 vistas (Bracket + Pools + Classificação + Inscritos) no OBS de uma só vez a partir dos Dados de Sincronização (ou Demo) sem alterar a vista ativa — ideal para cenas OBS separadas com URLs ?mode=..."
          },
          {
            "name": "TBD e Progressões",
            "desc": "«TBD» significa que o combate anterior ainda não terminou. Brackets de qualificação sem Grand Final (como Top 16 → Top 8) apresentam emblemas de progressão exatos (ex.: → TOP8 TEKKEN) em vez de uma falsa coroa de Campeão."
          }
        ],
        "warnings": [
          "O corte visual da Bracket (Top 8, Top 16 ou Top 32) NUNCA limita o número total de inscritos do teu torneio — um evento de 256 jogadores mostra todos os 256 em Inscritos, todos os grupos em Pools e o Top 32/16/8 na Bracket."
        ]
      },
      {
        "id": "bk-bracket-view",
        "icon": "🏆",
        "shortTitle": "Bracket (Top 8/16/32)",
        "title": "Bracket de Eliminação (Top 8 / Top 16 / Top 32 · Winners e Losers)",
        "what": "Apresentação de bracket de Eliminação Dupla ou Simples com Winners sempre em cima, Losers em baixo, Grand Finals (mais GF Reset opcional), emblemas verificados de Origem de Pool (ex.: P6·#1) e omissão automática de brackets de Redemption ou secundários.",
        "purpose": "Apresenta a progressão do torneio de forma clara em transmissões 1920×1080 sem necessidade de deslocação, com adaptação automática aos cortes que o teu torneio realmente tem (esbate cortes indisponíveis, como Top 32 num evento de 12 jogadores).",
        "steps": [
          "Seleciona Top 8, Top 16 ou Top 32 na barra HUD contextual.",
          "Filtra por Ambos, ▲ Winners ou ▼ Losers quando quiseres dar maior destaque a uma metade da bracket.",
          "Ativa ou desativa «Origem de Pool» para mostrar ou ocultar as etiquetas de proveniência verificada que associam cada jogador à respetiva pool Round Robin ou de Eliminação.",
          "Para ajustes manuais ou torneios offline, edita qualquer um dos 11 combates do Top 8 no separador operacional «🏆 Slots Top 8» (com a caixa Bloquear para proteger edições manuais durante novas sincronizações)."
        ],
        "modifies": "Atualiza state.brackets.bracketCut, bracketSide, showOrigin, bracketTree e state.top8.sourceSlots (publicado no OBS apenas ao clicar em Enviar/Aplicar em modo Rascunho, ou de imediato em modo Em Direto)."
      },
      {
        "id": "bk-pools-tree",
        "icon": "📊",
        "shortTitle": "Pools e Pool Única / Árvore",
        "title": "Pools (Round Robin e Eliminação) + Pool Única / Árvore de Pool",
        "what": "Uma vista unificada de Pools com dois submodos: «📊 Todas as Pools» (grelha multipool paginada que respeita tamanhos reais mistos de 4, 5, 6 ou 8+ jogadores) e «🔍 Pool Única» (adapta-se automaticamente ao formato real: Classificação Round Robin + Calendário de Combates OU Árvore de Pool de Eliminação).",
        "purpose": "As pools Round Robin NUNCA são representadas de forma incorreta como falsas brackets de Winners/Losers: a Pool Única apresenta uma tabela de classificação de 40% (W-L, ±G, apuramento verificado) ao lado de um calendário de combates ronda a ronda de 60%. Quando uma pool É de Eliminação Dupla ou Simples, a Pool Única mostra a sua verdadeira Árvore de Bracket da Pool.",
        "steps": [
          "Clica em «📊 Pools» na barra de ferramentas de Brackets.",
          "Em «📊 Todas as Pools», usa ◀ / ▶ para navegar pelas páginas de grupos (ajusta Pools/Página em Style Studio → Marca e Exibição ou no editor de Pools).",
          "Clica em «🔍 Pool Única» e escolhe qualquer Pool na lista pendente (ou clica diretamente num cartão de pool na pré-visualização) para inspecionar todos os combates Round Robin ou a Árvore de Pool de Eliminação.",
          "As edições manuais estão disponíveis nos separadores operacionais «📊 Pools» e «📋 Árvore e Classificação» em baixo."
        ]
      },
      {
        "id": "bk-standings-roster",
        "icon": "👥",
        "shortTitle": "Classificação e Inscritos",
        "title": "Tabela de Classificação (Top 8–64) e Lista de Inscritos Ilimitada",
        "what": "Duas vistas distintas: 📋 Classificação ordena as posições competitivas até ao Top 64 com emblemas automáticos PROVISÓRIA vs FINAL OFICIAL, enquanto 👥 Inscritos apresenta TODOS os participantes registados (16, 64, 128, 256+) sem qualquer limite.",
        "purpose": "A Classificação acompanha o ranking em direto durante e após as pools e finais; a Lista de Inscritos permite-te apresentar todos os jogadores em cenas de pré-evento ou intervalos com deslocação automática suave por GPU.",
        "controls": [
          {
            "name": "Corte e Disposição da Classificação",
            "desc": "Escolhe Top 8 / 16 / 32 / 64 e alterna entre 📄 Páginas de Transmissão (16/página com ◀/▶) ou 📜 Deslocação Suave."
          },
          {
            "name": "Controlos da Lista de Inscritos",
            "desc": "Colunas (Auto ou 2–6), Ordenação (Seed, A–Z, Pool, Posição), Modo de Deslocação (Auto / Deslocação / Estático), ⏸ Pausa, controlos deslizantes de Velocidade e Pausa Inicial/Final, filtros de Pool/Estado/Pesquisa e URL dedicado /brackets?mode=entrants."
          }
        ]
      },
      {
        "id": "bk-demo-tools",
        "icon": "🧰",
        "shortTitle": "Demo e Ferramentas da Barra",
        "title": "Modo Demo e Ferramentas Adicionais (Logótipo, Intro, PNG, URL, Repor, Fixar)",
        "what": "Gerador de dados de teste integrado mais utilitários rápidos de transmissão no lado direito da barra de pré-visualização de Brackets.",
        "controls": [
          {
            "name": "⚡ Demo",
            "desc": "Carrega dados fictícios de um torneio de 64 jogadores (Bracket, Pools, Classificação, Inscritos) para testar estilos em segurança sem um evento em direto. Fica sempre claramente identificado com o emblema DEMO; para regressar ao teu torneio real, clica em Sincronizar Dados + Aplicar/Enviar ou Limpar Torneio."
          },
          {
            "name": "🏷️ Logótipo",
            "desc": "Abre o Event Logo Studio para sincronizar automaticamente o logótipo do torneio, escolher na galeria de marca guardada, carregar um PNG ou ajustar a escala do logótipo (também podes clicar diretamente no logótipo na pré-visualização!)."
          },
          {
            "name": "🎬 Intro",
            "desc": "Reproduz novamente a coreografia de entrada de transmissão tanto na pré-visualização como no OBS em direto."
          },
          {
            "name": "⬇ PNG",
            "desc": "Renderiza e transfere um PNG perfeito ao píxel em 1920×1080 da vista que estiver aberta na pré-visualização."
          },
          {
            "name": "📋 URL",
            "desc": "Copia o URL de Fonte de Navegador OBS fixado no modo ativo (ex.: /brackets?mode=pools-groups)."
          },
          {
            "name": "↺ (Repor Estilo de Brackets)",
            "desc": "Repõe APENAS o estilo visual e as substituições de cor para as predefinições do design ativo — nunca elimina jogadores, pools nem pontuações."
          },
          {
            "name": "📌 Fixar",
            "desc": "Mantém o monitor de pré-visualização 16:9 fixo no topo enquanto percorres as definições do inspetor."
          }
        ]
      },
      {
        "id": "bk-carousel",
        "icon": "🎬",
        "shortTitle": "Carrossel de Apresentação",
        "title": "Modo de Apresentação / Carrossel Autónomo de Brackets (Lista de Reprodução)",
        "badge": "INTERVALO · OBS AUTÓNOMO",
        "diagram": "bracketsCarouselDiagram",
        "what": "Uma lista de reprodução autónoma em ciclo que corre diretamente dentro de /brackets (mesmo quando o separador do Painel de Controlo está fechado!) e alterna suavemente entre as vistas Inscritos, Pools, Classificação e Bracket durante pré-eventos e intervalos do torneio.",
        "purpose": "Mantém as cenas de intervalo vivas e informativas sem qualquer clique manual: salta automaticamente vistas vazias e espera que listas longas com deslocação GPU terminem antes de avançar.",
        "steps": [
          "Na área de trabalho de Brackets, expande a barra compacta «🎬 Modo de Apresentação / Carrossel» por baixo da pré-visualização (disponível no Modo Simples e no Modo Completo).",
          "Escolhe uma predefinição em 1 clique (Pré-Evento, Fase de Grupos ou Fase Final) OU cria a tua própria lista ordenada com «+ Adicionar Diapositivo», botões ↑/↓ para reordenar, caixas de ativação e duração por diapositivo (4–120 s).",
          "Nos diapositivos de Inscritos e Classificação, mantém marcada a opção «Aguardar fim da deslocação automática» para que listas extensas terminem a deslocação de forma limpa (com limite de tempo de segurança automático); se a lista couber no ecrã, aplica-se a duração fixa.",
          "Nos diapositivos de Pools, escolhe o Modo de Pools: Pool Atual, Todas as Pools (roda pool a pool com o seu próprio tempo em Seg/Pool) ou Pools Selecionadas (ativa etiquetas de pools específicas!).",
          "Ativa a lista de reprodução (respeita o modo Rascunho vs Em Direto — aplica no OBS quando estiveres pronto) e usa os controlos de reprodução em direto (Reproduzir/Pausar, Anterior, Seguinte ou ▶ Saltar para diapositivo) diretamente no Painel OU no compacto OBS Live Dock (/dock.html)!"
        ],
        "tips": [
          "A Sincronização Automática em segundo plano a cada 15 segundos atualiza resultados de combates em direto e novos inscritos de forma fluida, SEM reiniciar o temporizador do diapositivo ativo nem interromper transições.",
          "Se tiveres uma Fonte de Navegador OBS dedicada e fixada em /brackets?mode=entrants ou ?mode=pools-groups, esta respeita ?mode= e ignora o carrossel, a menos que adiciones explicitamente &carousel=1."
        ]
      },
      {
        "id": "bk-style-studio",
        "icon": "✨",
        "shortTitle": "Brackets Style Studio",
        "title": "Brackets Style Studio — Personalização Visual Unificada (17 Designs)",
        "badge": "STYLE STUDIO",
        "what": "Agrupa todas as definições visuais de Brackets num único separador unificado «✨ Style Studio» com 4 subcategorias focadas (Cores e Superfície, Tipos de Letra e Disposição, Padrão e FX, Marca e Exibição), claramente separado dos editores de dados operacionais (Slots Top 8, Pools, Árvore e Classificação, Lista de Inscritos).",
        "purpose": "Permite-te reestilizar Brackets, Pools, Classificação e Inscritos de forma coerente nos 17 designs integrados (CPT, EVO, TWT, EWC, Glass, SF6, Smash, etc.) com legibilidade calibrada para transmissão (100% = anterior 130%, deslizador 76%–180%) e Auto-Fit Universal para Nomes Longos.",
        "controls": [
          {
            "name": "🎨 Cores e Superfície",
            "desc": "Modo de Fundo (Tema / Personalizado / Transparente), cores de Gradiente, Ativar Substituição Total de Paleta (Fundo do Cartão, Contorno do Cartão, Texto Principal, Destaque do Vencedor, Linhas de Ligação, Cor de Destaque)."
          },
          {
            "name": "🔤 Tipos de Letra e Disposição",
            "desc": "Tipo de Letra de Destaque, Tipo de Letra de Corpo, Escala Calibrada do Tamanho do Texto (76%–180% com predefinição nítida de 100% para transmissão + tipos de letra personalizados do PC), Estilo de Cabeçalho, Corte da Célula de Combate, Estilo e Espessura das Linhas de Ligação e Raio dos Cantos do Cartão."
          },
          {
            "name": "✨ Padrão e FX",
            "desc": "Padrão de Fundo Animado (Tema / Símbolos / Grelha / Meio-Tom / Diagonal / Hexagonal / Nenhum), Direção, Velocidade, Opacidade, Escala e Coreografia de Entrada."
          },
          {
            "name": "🏷️ Marca e Exibição",
            "desc": "Título, Subtítulo, Emblema de Modo, Rodapé Deslizante (Ticker), seletor Event Logo Studio, interruptores Mostrar/Ocultar (Bandeiras, códigos ISO, Seeds, Patrocinadores, Logótipo, Ticker, GF Reset) e Pools Por Página."
          }
        ]
      }
    ]
  },
  {
    "id": "results",
    "icon": "🏅",
    "shortTitle": "Resultados",
    "badge": "SEPARADOR 4 · GRÁFICOS TOP 8 / TOP 12",
    "title": "Resultados — Guia de Top 8, Top 4, Pódio e Gráficos para Redes Sociais",
    "summary": "Gera gráficos de qualidade de transmissão para Top 8 / Top 12 / Top 4 / Pódio E Destaque de Vencedor 1P em 4 formatos nativos — 16:9 (OBS), 4:5 (Instagram/X), 1:1 (Quadrado) e 9:16 (Stories/TikTok/Shorts) — em 38 designs e 13 disposições, com enquadramento direto de retratos por arrasto, Resultados Style Studio e sincronização da classificação Start.gg/Challonge.",
    "topics": [
      {
        "id": "res-designs-layouts",
        "icon": "🖼️",
        "shortTitle": "Designs, Vencedor 1P e Formatos",
        "title": "38 Designs, 13 Disposições (incl. Vencedor 1P) e 4 Formatos Flexíveis",
        "diagram": "resultsFormatsDiagram",
        "what": "Uma biblioteca de 38 modelos de Palmarés construídos sobre 13 motores de disposição reais — entre os quais o exclusivo 👑 Destaque de Vencedor / 1 Jogador (com composições Hero Split, Cartaz Central e Cartão Vetorial Emoldurado) — mais alternância instantânea entre 16:9 (1920×1080), 4:5 (1080×1350), 1:1 (1080×1080) e 9:16 (1080×1920) e faixa opcional Top 12 (9.º × 4).",
        "purpose": "Produz o teu ecrã de celebração em direto no OBS (16:9 em /top8), cartazes para redes sociais (4:5 e 1:1), Stories/Shorts verticais (9:16) e cartões individuais de Campeão ou de destaque Top 8 a partir exatamente da mesma lista de jogadores.",
        "tips": [
          "Clica em «👑 Vencedor 1P» na barra superior (ou escolhe qualquer design no filtro 👑 Vencedor 1P) para destacar o 1.º lugar — ou muda «Jogador em Destaque» (1.º–8.º) para exportar um conjunto completo de cartões individuais de Top 8 para redes sociais!",
          "Também podes carregar uma Imagem Personalizada de Vencedor (ex.: foto do jogador com o troféu) no painel Destaque de Vencedor, ou usar ?aspect=9:16 numa segunda Fonte de Navegador OBS."
        ]
      },
      {
        "id": "res-preview-framing",
        "icon": "🎯",
        "shortTitle": "Pré-visualização e Enquadramento",
        "title": "Pré-visualização em Direto e Enquadramento Direto de Retratos",
        "what": "Um monitor de pré-visualização interativo (results.html?preview=1) onde podes arrastar diretamente QUALQUER um dos 8/12 retratos de personagem, fazer zoom com a roda do rato, saltar para as posições 1.º–8.º e exportar PNGs em alta resolução.",
        "steps": [
          "Escolhe 🖥 16:9 (transmissão OBS) ou 📱 4:5 (cartaz para Twitter/Instagram) na barra de ferramentas superior direita.",
          "Arrasta qualquer retrato diretamente na pré-visualização para centrar o rosto da personagem (roda do rato para ampliar ou reduzir).",
          "Usa «🎛 Enquadramento Global de Imagem (Todos os 8 Jogadores Juntos)» no separador Jogadores para deslocar ou ampliar todos os renders de uma só vez e depois afina cartões individuais através de 🎯.",
          "Clica em «🎬 Intro» para pré-visualizar animações de revelação escalonadas ou em «⬇ PNG» para transferir o gráfico finalizado."
        ],
        "modifies": "Atualiza state.results em direto em /top8. Voltar a sincronizar a classificação do torneio NUNCA apaga o teu enquadramento manual de retratos (charZoom, charX, charY, charFlip) nem as formas individuais dos cartões!"
      },
      {
        "id": "res-style-studio",
        "icon": "✨",
        "shortTitle": "Palmarés Style Studio",
        "title": "Palmarés Style Studio — Centro Visual Unificado",
        "badge": "STYLE STUDIO",
        "what": "Organiza toda a personalização visual do Palmarés dentro de «✨ Style Studio» com 4 subcategorias claras (Disposição e Informação, Formas e Cores, FX e Padrão, Cabeçalho e Pack), nitidamente separado do editor de dados «🏅 Jogadores (Top 8/12)».",
        "controls": [
          {
            "name": "📐 Disposição e Informação",
            "desc": "Alinhamento, posição vertical, sombra de contraste (scrim), escala e desvios X-Y dos dados do jogador, posição/escala do Emblema de Posição (1.º–8.º) e Espaçamento entre Cartões, além da Janela de Arte da Personagem (Ajuste, Foco Y, Largura da Faixa, Esbatimento das Bordas + predefinições em 1 clique Grande Plano / Corpo Inteiro / Esquerda Larga)."
          },
          {
            "name": "🎨 Formas e Cores",
            "desc": "Substituição de Disposição (todos os 12 motores), Forma Global do Cartão e Estilo/FX/Espessura/Corte/Cor do Contorno, Tipo de Letra de Destaque, modos de Bandeira e Avatar, Modo de Fundo (Tema/Personalizado/Transparente), cores de Destaque e Ouro de Campeão, Zoom/Y Global e interruptores de visibilidade (Coroa, Patrocinador, Nome da Personagem, @Handles, Seed, Inscritos)."
          },
          {
            "name": "✨ FX e Padrão",
            "desc": "Animação de Entrada Escalonada, Velocidade, Atraso Escalonado (ms), FX Ambiente, Movimento em Repouso do Cartão e Padrão de Fundo Animado (tipo, direção, velocidade, opacidade, escala)."
          },
          {
            "name": "🏷️ Cabeçalho e Pack",
            "desc": "Título do Evento, Subtítulo, número de Inscritos, Data/Rodapé, seletor Event Logo Studio e seletor de Jogo e Pack de Renders de Personagens."
          }
        ]
      },
      {
        "id": "res-players",
        "icon": "🏅",
        "shortTitle": "Jogadores e Classificação",
        "title": "Gerir Jogadores, Cartões Individuais e Classificação Start.gg / Challonge",
        "what": "Permite edição manual do Top 8 / Top 9 / Top 12 e importação em 1 clique a partir da classificação sincronizada da Camada 1 (Start.gg / Challonge / Parry.gg) — com suporte para Equipas Multipersonagem (2v2 / 3v3 como KOF, DBFZ, UMvC3) por cartão e Fundos de Cartão com Bandeira de País / Meme individuais.",
        "steps": [
          "Em torneios sincronizados: clica em «✓ Aplicar Classificação» (barra superior) ou em «🔄 Sincronizar Agora» — o emblema apresenta PROVISÓRIA durante o torneio em direto ou FINAL quando concluído.",
          "Ativa «Mostrar Top 12 (9.º × 4)» se quiseres apresentar os 4 jogadores empatados em 9.º lugar (suporte completo de arrasto, zoom, fundo de bandeira e caixas multipersonagem sem cortes!).",
          "Edita o Patrocinador, Nome, Bandeiras de País/Região/Pirata-Meme, Personagem ou @Handle de qualquer jogador, ou carrega uma fotografia personalizada.",
          "Clica em 🎯 em qualquer linha de jogador para expandir: (1) Slots de Equipa Multipersonagem (adiciona 2, 3+ lutadores independentes, carrega PNGs personalizados, reordena, escolhe disposição Mini-Caixa ou Dividida — sem precisares de fundir PNGs previamente!), (2) Fundo de Bandeira de País / Meme para esse cartão com opacidade e interruptor independentes, e (3) Enquadramento individual (Zoom, X, Y, Espelhar) e substituição da Forma do Cartão!"
        ],
        "tips": [
          "Aplicar a Classificação no Palmarés NUNCA substitui os teus overlays de Brackets ou Scorebar — cada área de trabalho permanece isolada em segurança.",
          "Se a alternância Bandeira ↔ Logótipo de Equipa estiver ATIVA, o Palmarés aplica-a de forma limpa ao pequeno emblema de bandeira de cada cartão e preserva SEMPRE o teu grande fundo decorativo de Bandeira de País/Meme!"
        ]
      }
    ]
  },
  {
    "id": "tournaments",
    "icon": "🏆",
    "shortTitle": "Torneios",
    "badge": "SEPARADOR 5 · START.GG, CHALLONGE, PARRY.GG E FLUXO TO",
    "title": "Torneios — Start.gg, Challonge, Parry.gg, Dados de Sincronização e Fluxo em Direto",
    "summary": "Liga Start.gg, Challonge, Parry.gg ou Demo Offline em 1 clique, sincroniza automaticamente o jogo detetado nos 4 overlays, segue o Fluxo TO em 4 Passos, compreende a segurança entre Dados de Sincronização da Camada 1 e OBS em Direto, gere a Fila de Stream com ⏮ Anterior / ⏭ Seguinte, acompanha o Seeding e exporta o Histórico de Combates.",
    "topics": [
      {
        "id": "trn-sync-data",
        "icon": "🔄",
        "shortTitle": "Sincronização (Camada 1 vs OBS)",
        "title": "Arquitetura de Sincronização: Porque Sincronizar NUNCA Substitui o OBS Automaticamente",
        "badge": "CONCEITO CRÍTICO",
        "diagram": "layer1VsLayer2",
        "what": "Um fluxo de dados unificado em duas camadas: clicar em «🔄 Sincronizar Dados» (ou ligar um torneio) transfere inscritos, seeds, pools, árvores de pool, brackets Top 8/16/32, classificação, sets e fila de stream para a Camada 1 (data/tournament-sync.json) sem tocar no OBS em direto (Camada 2: data/state.json).",
        "purpose": "Dá-te confiança total para atualizar os dados do torneio a meio da transmissão, consultar os próximos sets ou verificar atualizações de bracket sem nunca surpreender os espetadores com uma mudança indesejada no overlay.",
        "steps": [
          "Passo 1 (Importar): liga Start.gg, Challonge ou Demo — a ligação obtém e sincroniza automaticamente todos os dados do torneio na Camada 1.",
          "Passo 2 (Preparar Overlays OBS): clica uma vez em «🚀 Carregar nos Overlays» («Aplicar no OBS» na barra superior) para preencher Título, Logótipo Oficial, Brackets, Palmarés e VS Seguinte, com 100% dos teus estilos visuais intactos.",
          "Passo 3 (Gerir Combates em Direto): carrega sets da stream a partir de Torneios ou da gaveta visual de Combates Sincronizados dentro de Scorebars / VS Splash.",
          "Passo 4 (Mudar / Encerrar Evento): clica em «🧹 Limpar Torneio» → «Limpar Torneio Completamente (Recomendado)» para apagar dados antigos e caches do torneio sem deixar resíduos, com todos os teus designs visuais preservados."
        ],
        "tips": [
          "A barra superior de sincronização mostra o fornecedor (START.GG / CHALLONGE / PARRY.GG / DEMO), a hora da última sincronização, as contagens de inscritos/sets/pools/classificação e as capacidades detetadas (ex.: Top 8/16 · 8 Pools).",
          "A Sincronização Automática de Jogo (#chk-trn-autogame, ATIVA por predefinição) deteta automaticamente o jogo do torneio e sincroniza os Packs de Personagens e emblemas de jogo em Scorebars, VS Splash, Palmarés e Brackets, sem alterar os designs visuais!",
          "Ativar «Auto-Sincronização (15s)» mantém a Camada 1 atualizada E envia silenciosamente resultados de combates recentes e novos inscritos para o OBS de Brackets em direto quando o mesmo torneio está associado."
        ]
      },
      {
        "id": "trn-startgg",
        "icon": "🟣",
        "shortTitle": "Configurar Start.gg",
        "title": "Integração Start.gg, Seleção de Evento e Privacidade do Token",
        "what": "Integração direta via GraphQL com o Start.gg, com suporte para lista paginada completa de inscritos (sem limite de 64 jogadores), deteção multifase (Pools Round Robin → Top 16 → Top 8), omissão de Redemption, Fila de Stream, cache do Logótipo Oficial do Evento e envio de resultados.",
        "steps": [
          "Gera um token de API pessoal gratuito em Start.gg → Definições de Programador (nunca partilhes o teu token em direto!).",
          "Em Torneios → 🟣 Start.gg, cola o URL ou slug do teu torneio (ex.: https://www.start.gg/tournament/your-event/event/tekken-8) e cola o teu token de API.",
          "Por predefinição, «Guardar Token no PC» está DESMARCADO (apenas em RAM nesta sessão, nunca escrito em disco). Só o deves marcar no teu PC pessoal e de confiança para transmissões.",
          "Clica em «🔌 Ligar e Importar». Se o torneio tiver vários jogos ou eventos, usa a lista pendente de Evento para alternar — todos os sets, pools, brackets, classificação e inscritos voltam a sincronizar automaticamente.",
          "Se quiseres, ativa «Auto-Sincronização (15s)» para atualizar a Camada 1 em segundo plano a cada 15 segundos (continua a nunca substituir o OBS automaticamente!)."
        ],
        "warnings": [
          "Se o Start.gg devolver um erro de autenticação (401/403), gera novamente o teu token e verifica se tens permissões de administração/reporte caso queiras usar «📤 Reportar Resultado». A leitura de brackets públicas funciona com qualquer token pessoal do Start.gg."
        ]
      },
      {
        "id": "trn-challonge",
        "icon": "🟠",
        "shortTitle": "Configurar Challonge",
        "title": "Integração Challonge (Fase Única e Pools de Fase de Grupos)",
        "what": "Integração REST unificada com o Challonge que gera exatamente o mesmo esquema da Camada 1 que o Start.gg: brackets Top 8/16/32, Pools de Fase de Grupos + Árvores de Pool, classificação em direto provisória/final, lista completa de inscritos e reporte de resultados.",
        "steps": [
          "Muda o separador de fornecedor para «🟠 Challonge».",
          "Cola o URL ou slug do torneio (em eventos de organização/subdomínio, usa o formato subdomínio-slug ou cola o URL completo) e introduz a tua chave de API do Challonge.",
          "Clica em «🔌 Ligar e Importar» — uma única sincronização unificada preenche Sets, Brackets, Pools (se for em Duas Fases), Classificação e Inscritos.",
          "Usa «🚀 Carregar nos Overlays» para preencher os teus overlays OBS sem perderes os teus estilos visuais."
        ]
      },
      {
        "id": "trn-parrygg",
        "icon": "🟢",
        "shortTitle": "Configurar Parry.gg",
        "title": "Integração Parry.gg (gRPC-Web · Unificação Total na Camada 1)",
        "badge": "NOVO · FORNECEDOR UNIFICADO",
        "what": "Integração nativa via gRPC-Web com o Parry.gg totalmente unificada com Start.gg e Challonge: obtém eventos, seeds/inscritos sem duplicados, pools, brackets Top 8/16/32, classificação, sets e logótipos/avatares oficiais via CDN (parrygg.b-cdn.net) na Camada 1.",
        "steps": [
          "Gera uma chave de API gratuita nas definições da tua conta Parry.gg (clica na ligação «OBTER TOKEN GRÁTIS ↗» dentro do separador Parry.gg).",
          "Muda o separador de fornecedor para «🟢 Parry.gg», cola um URL público do torneio (ex.: https://parry.gg/your-tournament) OU um URL de administração com /_manage/... e introduz a tua chave de API.",
          "Clica em «🔌 Ligar e Importar» — funciona de forma limpa mesmo em torneios de teste recém-criados ou ainda por iniciar (CREATED) antes de carregares em Iniciar Torneio.",
          "Clica em «🚀 Carregar nos Overlays» para preencher Scorebar, VS Splash, Brackets (todas as 4 vistas sem recurso a DEMO!) e Palmarés, com 100% dos teus estilos visuais preservados."
        ],
        "tips": [
          "A tua chave de API do Parry.gg permanece 100% local (apenas em RAM por predefinição, ou guardada localmente em data/integrations.json se marcares «Guardar Token no PC» — nunca é enviada para lado nenhum)."
        ]
      },
      {
        "id": "trn-live-queue",
        "icon": "🎮",
        "shortTitle": "Fila, Anterior/Seguinte e Reporte",
        "title": "Fila de Stream, Barra de Combate Ativo (⏮ Anterior / ⏭ Seguinte / Reportar) e Seeding",
        "what": "Gestão de combates em direto na fila de Torneios, na Barra de Combate Ativo global (#active-match-bar) e nas Gavetas visuais de Combates Sincronizados em Scorebars e VS Splash.",
        "controls": [
          {
            "name": "⏮ Anterior (com Histórico da Sessão)",
            "desc": "Regressa ao combate anterior que geriste (até 20 combates) E restaura a pontuação que tinhas antes de avançar — o teu melhor aliado se te esqueceste de corrigir um ponto ou reportar um set!"
          },
          {
            "name": "⏭ Seguinte na Fila",
            "desc": "Avança de forma limpa para o próximo set aberto ou de stream na tua fila."
          },
          {
            "name": "📤 Reportar Resultado",
            "desc": "Submete o resultado atual do Scorebar de volta para o Start.gg / Challonge (com resumo de confirmação) e volta a sincronizar automaticamente a Camada 1 para que as brackets se atualizem de imediato."
          },
          {
            "name": "⚔️ VS / 💾 Histórico / 🔒 Bloquear",
            "desc": "Envia o set ativo para o VS Splash, guarda o set no Histórico de Combates local ou Bloqueia o combate ativo contra substituições acidentais."
          },
          {
            "name": "Subseparador 🎯 Seeding e Fases",
            "desc": "Alterna entre Seed Inicial do Evento e Seed de Fase, controla a visibilidade de seeds em Scorebar / VS / Palmarés, pesquisa inscritos e clica em «Sincronizar Seeds P1/P2 em Direto»."
          },
          {
            "name": "Subseparador 📜 Histórico de Combates e H2H",
            "desc": "Regista os sets guardados, calcula em direto o histórico Frente a Frente (Head-to-Head) para o confronto P1 vs P2 ativo e exporta o histórico para JSON ou CSV."
          }
        ]
      },
      {
        "id": "trn-demo-clear",
        "icon": "🧹",
        "shortTitle": "Demo e Limpeza Total",
        "title": "Modo Demo Offline (13 Jogos) e Limpeza Atómica do Torneio",
        "what": "Um simulador de torneio 100% offline (64 inscritos, 4 pools, fila de stream, brackets Top 8/16/32 e classificação em 13 jogos) aliado à ferramenta atómica «🧹 Limpar Torneio».",
        "purpose": "Permite-te ensaiar toda a tua transmissão OBS e o Style Studio offline antes do dia do torneio e depois apagar de forma limpa todos os dados de demonstração ou do evento anterior, sem vestígios de nomes, logótipos ou brackets em cache.",
        "steps": [
          "Para ensaiar offline: seleciona «⚡ Demo (Offline)», escolhe qualquer um dos 13 jogos e clica em «🔌 Ligar e Importar».",
          "Ao mudar para um torneio real (ou ao terminar o evento): clica em «🧹 Limpar Torneio» (em Torneios ou na barra global superior).",
          "Escolhe «🧹 Limpar Torneio Completamente (Recomendado)» para apagar de forma atómica dados antigos do torneio, pools, brackets, combate ativo e logótipos automáticos em TODOS os overlays, com 100% dos teus designs, predefinições, SFX e tokens de API intactos."
        ]
      }
    ]
  },
  {
    "id": "overlay-studio",
    "icon": "🎨",
    "shortTitle": "Overlay Studio",
    "badge": "SCOREBARS PERSONALIZADOS · ZERO CÓDIGO",
    "title": "Overlay Studio — Cria Scorebars Personalizados com os Teus Próprios PNGs",
    "summary": "Guia visual prático de cada ecrã e submenu do Overlay Studio: o que significam «Asas» e «Placa Central», a forma mais rápida de começar (carrega APENAS a Asa P1 e espelha automaticamente para P2!), alteração de cor multicamada em direto, perfurador de orbes de ronda, placas personalizadas de Barra de Evento / Comentadores, fundos de contraste e partilha em .fgcpack.zip.",
    "topics": [
      {
        "id": "os-concepto-alas",
        "icon": "🦅",
        "shortTitle": "Conceito de Asas e Caminhos",
        "title": "O Que São «Asas», «Placa Central» e as 3 Formas de Criar o Teu Overlay",
        "badge": "COMEÇA AQUI · 30 SEGUNDOS",
        "diagram": "overlayStudioAnatomyDiagram",
        "what": "Chamamos «Asa P1» à barra esquerda do jogador e «Asa P2» à barra direita porque se estendem para fora como asas a partir da «Placa Central» do meio (onde ficam a Ronda e o Formato por cima do temporizador do jogo).",
        "purpose": "Mostra-te as peças exatas de um scorebar de jogos de luta e permite-te escolher o fluxo mais simples para a tua arte gráfica sem complicações.",
        "controls": [
          {
            "name": "◀️ Asa P1 (Barra Esquerda)",
            "desc": "A placa gráfica esquerda que recebe Bandeira, Patrocinador + Nome e Pontuação de P1. Exporta-a VAZIA (PNG transparente, sem texto nem bandeiras pintadas nela)."
          },
          {
            "name": "▶️ Asa P2 (Barra Direita — Autoclonada!)",
            "desc": "NÃO precisas de desenhar P2 em separado se ambos os lados forem simétricos: carrega APENAS a Asa P1 e o estúdio espelha-a automaticamente para P2 (e permite-te mudar a cor de P2 de forma independente!)."
          },
          {
            "name": "🏆 Placa Central (Opcional)",
            "desc": "Pequena barra ou emblema superior central para «WINNERS FINALS · FT3» por cima do temporizador. Ignora-a se o teu design apresentar o texto da ronda limpo, sem placa."
          },
          {
            "name": "🏷️ Barra de Evento e 🎙️ Comentadores (Opcional)",
            "desc": "Placas inferiores opcionais de transmissão. Se as carregares, substituem automaticamente a Barra de Evento / Comentadores integrados no OBS."
          }
        ],
        "tips": [
          "Recomendado para 90% dos designs: escolhe «🧩 Peças Modulares (Asas + Centro)» e carrega primeiro APENAS o PNG da tua Asa P1. Podes clonar/espelhar para P2 em 1 clique, alterar a cor de P2 e manter animações de entrada OBS independentes à Esquerda (←) e à Direita (→).",
          "Queres arte assimétrica (gráfico diferente em P1 e P2)? Basta desmarcar «🪞 Espelhar P1» e carregar um PNG separado para a Asa P2.",
          "Queres várias partes com cor personalizável (como luvas do Kazuya + sombra do nome + placa FT)? Exporta cada parte como um PNG próprio e adiciona-as com «+ Peça Lateral (P1+P2)» ou «+ Peça Central».",
          "Já tens tudo fundido num único PNG transparente de 1920×1080? Usa «🖼️ 1 Imagem Completa (1920×1080)» — lembra-te apenas de que anima como um bloco único em vez de asas separadas."
        ]
      },
      {
        "id": "os-hub-referencias",
        "icon": "🏠",
        "shortTitle": "Hub e Referências Base 1080p",
        "title": "Hub do Estúdio e Transferência de Referências Base 1080p (Antes do Photoshop/Canva)",
        "badge": "PASSO 0 · PREPARAÇÃO DO DESIGN",
        "diagram": "overlayStudioWorkflowDiagram",
        "media": [
          {
            "src": "/assets/tutorials/os-hub-overview.jpg",
            "kind": "img",
            "badge": "HUB DO ESTÚDIO",
            "caption": "Hub do Estúdio: alterna entre módulos (Scorebars / futuro Palmarés), cria novos overlays, transfere referências 1080p dos jogos ou gere os teus scorebars personalizados guardados."
          },
          {
            "src": "/assets/tutorials/os-refs-download.webp",
            "kind": "gif",
            "badge": "GIF · 7 JOGOS",
            "caption": "Seletor de Referências Base (1080p) em 1 clique: transfere a captura real de jogo (Pré-visualização) OU o Guia Transparente de Zonas Seguras do HUD para qualquer um dos 7 jogos."
          }
        ],
        "what": "O ecrã inicial do Overlay Studio onde começas novos scorebars personalizados, abres, duplicas, exportas ou eliminas os existentes e transferes ficheiros de referência de jogo exatos ao píxel em 1920×1080.",
        "steps": [
          "Antes de desenhares no Photoshop, Canva, Figma, Photopea ou GIMP, clica em «🖼️ Referências Base (1080p) ▾».",
          "Clica em «🖼️ Pré-visualização» junto ao teu jogo (Tekken 8, SF6, 2XKO, Fatal Fury, Smash, Avatar, MK1) para transferir uma captura de jogo exata ao píxel em 1920×1080 — coloca-a como camada inferior no Photoshop para veres barras de vida, retratos e orbes de ronda à escala real.",
          "Opcionalmente, clica em «📐 Guia» para transferir também o PNG transparente 1920×1080 de Zonas Seguras do HUD (VERMELHO = HUD do jogo a não cobrir, VERDE = zona segura das asas, CÍRCULOS CIANO = orbes de ronda exatos).",
          "IMPORTANTE: oculta ou elimina a camada de Pré-visualização/Guia antes de exportares o teu PNG transparente!",
          "De volta ao Hub do Estúdio, escreve um Nome para o Scorebar, escolhe o Jogo de Destino e clica em «🧩 Peças Modulares (Asas + Centro)» (ou arrasta o teu PNG diretamente para cima do cartão!)."
        ],
        "controls": [
          {
            "name": "🎛️ Scorebars / 🏆 Palmarés (Em breve)",
            "desc": "Seletor superior de âmbito que prepara o Overlay Studio para futuros modelos personalizados de Palmarés / Top 8 a par dos Scorebars."
          },
          {
            "name": "✏️ Retomar «<Overlay>» → / 🏠 Hub do Estúdio",
            "desc": "Volta diretamente ao último overlay que editaste a partir do Hub, ou regressa ao Hub a qualquer momento através da barra superior do Editor."
          },
          {
            "name": "📂 Os Meus Scorebars Personalizados",
            "desc": "Galeria de miniaturas em direto que mostra AMBAS as asas à escala real, com 1 clique para Editar, Usar/Em Direto, Exportar .zip, Duplicar e 2 cliques para Eliminar."
          }
        ]
      },
      {
        "id": "os-paso1-alas",
        "icon": "🖼️",
        "shortTitle": "Passo 1 · Carregar Asas",
        "title": "Passo 1 (Arte): O Que Carregar, Como Carregar e Espelhamento Automático P1 → P2",
        "badge": "PASSO 1 · ARTE BASE",
        "media": [
          {
            "src": "/assets/tutorials/os-step1-wings.jpg",
            "kind": "img",
            "badge": "PASSO 1 · ASAS",
            "caption": "Barra lateral de Arte do Passo 1: carrega a Asa P1, mantém ativo «Espelhar P1» (inverte automaticamente para P2 com cor independente) e adiciona a Placa Central se quiseres."
          }
        ],
        "what": "Onde carregas os teus ficheiros gráficos (PNG, WebP, SVG, GIF ou vídeo WebM transparente) e decides se P2 espelha P1 automaticamente ou usa arte própria.",
        "steps": [
          "Carrega APENAS «◀️ Asa P1 (Barra Esquerda)»: arrasta e larga ou clica em Carregar PNG. Asas recortadas de qualquer tamanho (ex.: 520×64 px) funcionam perfeitamente — não precisas de as preencher até 1920×1080!",
          "Verifica «▶️ Asa P2 (Barra Direita)»: com «🪞 ESPELHAR P1» marcado (predefinição), P2 aparece invertida horizontalmente de imediato. Arrasta P1 no canvas e P2 espelha de forma simétrica.",
          "Queres arte diferente em P2 (ex.: emblema ou texto assimétrico)? Desmarca «🪞 ESPELHAR P1» e carrega o teu PNG separado de P2.",
          "Opcional «🏆 Placa Central»: carrega o gráfico central de ronda/FT e este fica centrado automaticamente no topo ao meio.",
          "Gráficos Extra opcionais (fundo do Passo 1): «🧤 Arte Frontal Sobreposta» fica POR CIMA dos nomes dos jogadores (ideal para luvas, faíscas ou molduras sobrepostas) e «🔥 Imagem Personalizada de Match Point» aparece APENAS quando um jogador chega a Match Point."
        ],
        "tips": [
          "Resgate Inteligente de Asa Recortada: se largares por engano uma asa pequena e recortada no espaço «1 PNG Completo 1080p», o Overlay Studio deteta-a automaticamente e converte-a em Asa P1 + Asa P2 Espelhada para nunca a esticar!",
          "Usa o ícone 🔒 Bloquear em qualquer cartão de arte assim que estiver posicionado, para nunca arrastares o fundo por engano enquanto moves os nomes dos jogadores."
        ]
      },
      {
        "id": "os-paso1-piezas-recolor",
        "icon": "🎨",
        "shortTitle": "Multipeça e Cor em Direto",
        "title": "Peças Multicamada e Alteração de Cor em Direto (Luva, Sombra do Nome, Barra FT, Tachas...)",
        "badge": "DESIGN PRO · ZERO PHOTOSHOP",
        "diagram": "overlayStudioRecolorDiagram",
        "media": [
          {
            "src": "/assets/tutorials/os-recolor-modes.webp",
            "kind": "gif",
            "badge": "GIF · PALETAS EM DIRETO",
            "caption": "Um único scorebar personalizado com cor alterada em direto entre Carmesim, Ouro Obsidiana, Roxo Reina, Esmeralda e Azul EVO através de Cor 3D + Ligações de Cor."
          }
        ],
        "what": "Permite-te carregar camadas PNG separadas (ex.: Luva, Barra de Sombra do Nome, Placa Central FT, Tachas Metálicas) e alterar a cor de cada uma de forma independente — tanto no Overlay Studio COMO em direto durante um torneio a partir de Scorebars → Style Studio.",
        "steps": [
          "No Photoshop/Canva, oculta todas as outras camadas e exporta cada parte com cor personalizável como um PNG transparente separado (ex.: glove_p1.png, name_shadow_p1.png, studs_p1.png, ft_bar.png).",
          "No Passo 1 → «🧩 Adicionar Peça Gráfica Extra (Overlay Multipeça)», clica em «+ 🪞 Peça Lateral (P1+P2)» para partes presentes nos dois lados (autoclona P1 → P2!) ou em «+ 🏆 Peça Central» para elementos centrais.",
          "Dá um nome claro a cada peça (ex.: «Luva», «Sombra do Nome») e define qual fica à frente com as setas ▲ / ▼.",
          "Escolhe o modo de cor em cada peça: usa «🎨 Cor 3D» para gráficos com relevo/sombreamento (preserva todo o volume 3D e sombras!), «💧 Preenchimento Alfa» para formas ou sombras planas, «🌈 Matiz» para deslocar uma faixa de destaque numa barra escura ou «Original» para a deixar intacta.",
          "Escolhe a respetiva «Ligação de Cor de Scorebars»: associa placas principais a 🔗 P1/P2 Principal, sombras de fundo a 🔗 Superfície da Placa / Fundo, barras FT a 🔗 Centro / FT, partes independentes a 🎛 Cor Própria ou logótipos/tachas metálicas a 🔒 Manter Arte Original (Nunca Tingir)."
        ],
        "tips": [
          "Sugestão para os melhores resultados de cor: exporta a tua peça base em BRANCO limpo, CINZENTO CLARO ou numa cor viva saturada — «🎨 Cor 3D» consegue inclusive recolorir de forma limpa barras escuras ou pretas sombreadas sem perder os reflexos!",
          "Assim que fica ativo em Scorebars, CADA peça gráfica visível surge na barra de etiquetas «🎨 Cores de Peças Personalizadas em Direto»: clica numa peça na pré-visualização para destacar a sua etiqueta a ciano, muda a cor APENAS dessa peça de forma independente (mesmo com uma paleta Gradiente/Sólida do Style Studio ativa!), limpa substituições individuais com ✕, copia P1 → P2 ou clica em «💾 Guardar em Personalizado» para fixar o novo visual de forma permanente!"
        ]
      },
      {
        "id": "os-paso1-inferiores",
        "icon": "🏷️",
        "shortTitle": "Passo 1 · Evento e Comentadores",
        "title": "Passo 1 (Placas Inferiores): Barra de Evento e Terços Inferiores de Comentadores",
        "badge": "OPCIONAL · SUBSTITUIÇÃO AUTO OBS",
        "media": [
          {
            "src": "/assets/tutorials/os-step1-lowerthirds.jpg",
            "kind": "img",
            "badge": "TERÇOS INFERIORES",
            "caption": "Carrega PNGs personalizados de Barra de Evento e Comentadores no Passo 1: os campos em direto de Título/Subtítulo e Comentador 1/2 são criados automaticamente no fundo do canvas 1080p."
          }
        ],
        "what": "Placas gráficas personalizadas opcionais na parte inferior do enquadramento 1920×1080 para a Barra de Evento do teu torneio e cabine de Comentadores, totalmente sincronizadas com os interruptores de Scorebars e com o Event Bar Studio.",
        "steps": [
          "Desce no Passo 1 até «🏷️ Placas de Barra de Evento e 🎙️ Comentadores».",
          "Larga ou carrega o teu PNG da Barra de Evento (ex.: 600×84 px transparente) — o Overlay Studio coloca-o em baixo ao centro e cria automaticamente camadas de texto em direto para Título e Subtítulo do Evento no seu interior.",
          "Larga ou carrega o teu PNG de Comentadores (ex.: 760×84 px transparente) — os espaços Nome + @Handle de Comentador 1 e Comentador 2 são criados automaticamente no seu interior.",
          "Ativa «🏷️ Testar Evento» e «🎙️ Testar Comentadores» na barra superior do Estúdio para pré-visualizar e ajustar a posição do texto (também podes ativar Ticker do Evento, Logótipo do Evento, Comentador 3 ou Logótipo de Comentadores no Passo 2!).",
          "Cada placa dispõe da sua própria faixa Cor 3D / Preenchimento Alfa / Matiz para combinar com a paleta da tua transmissão ou reagir em direto às cores personalizadas da Barra de Evento."
        ],
        "tips": [
          "Substituição Automática Inteligente: se NÃO carregares uma placa personalizada de Barra de Evento ou de Comentadores, a Barra de Evento / Comentadores integrados normais continuam a funcionar automaticamente no OBS.",
          "Empilhamento Automático sem Sobreposição: ativar a Barra de Evento e os Comentadores ao mesmo tempo no OBS empilha automaticamente os Comentadores acima da Barra de Evento de forma limpa — e a Escala/Desvio Global do Scorebar superior NUNCA empurra as placas inferiores para fora do ecrã!"
        ]
      },
      {
        "id": "os-paso2-elementos",
        "icon": "🧩",
        "shortTitle": "Passo 2 · Elementos em Direto",
        "title": "Passo 2 (Elementos): Scanner Auto-Fit, Dados em Direto e Arrasto com Espelho",
        "badge": "PASSO 2 · POSICIONAMENTO",
        "media": [
          {
            "src": "/assets/tutorials/os-step2-elements.jpg",
            "kind": "img",
            "badge": "PASSO 2 · ARRASTO ESPELHADO",
            "caption": "Move ou redimensiona qualquer caixa de P1 (contorno azul) e P2 (contorno roxo tracejado espelhado) alinha-se simetricamente em tempo real!"
          }
        ],
        "what": "Ativa ou desativa os elementos de dados em direto que aparecem no teu overlay (Nomes, Pontuações, Ronda, Bandeiras, ISO de País, @Handles, Seeds, Personagens, [W]/[L], Match Point, Logótipos e textos dos Terços Inferiores) e arrasta-os diretamente sobre a tua arte.",
        "steps": [
          "Clica no botão roxo «✨ Auto-Fit de Textos Dentro da Minha Arte»: o scanner alfa lê os píxeis opacos exatos das tuas asas PNG e coloca Bandeiras, Nomes de Jogadores, Pontuações e Ronda de forma limpa no interior em 1 segundo.",
          "Marca APENAS os elementos que o teu scorebar usa (deixa os restantes desmarcados para manter o HUD limpo).",
          "Arrasta e redimensiona qualquer elemento diretamente no canvas. Mantém ativo «🪞 Espelho em Direto P1 ⇄ P2» para que alinhar P1 espelhe P2 automaticamente!",
          "Mantém premida a tecla Alt enquanto arrastas se alguma vez quiseres mover apenas UM lado sem tocar no outro. Usa as teclas de seta para microajustes de 1 px (Shift + Setas = 10 px) e Ctrl+Z para Desfazer.",
          "Clica no pequeno ícone de paleta 🎨 junto a qualquer linha de elemento para saltar diretamente para os seus tipos de letra e cores no Passo 3."
        ]
      },
      {
        "id": "os-paso3-estilo",
        "icon": "✨",
        "shortTitle": "Passo 3 · Estilo, Recorte e Orbes",
        "title": "Passo 3 (Estilo): Tipos de Letra, Máscara de Bandeira na Asa e Perfurador de Orbes",
        "badge": "PASSO 3 · ACABAMENTO E GUARDAR",
        "media": [
          {
            "src": "/assets/tutorials/os-step3-style.jpg",
            "kind": "img",
            "badge": "PASSO 3 · CONTROLOS",
            "caption": "Seleciona qualquer elemento no canvas ou pelas etiquetas superiores para personalizar Tipos de Letra, Cores, Máscara de Recorte na Asa, Recortes de Orbes de Ronda e Intro OBS."
          },
          {
            "src": "/assets/tutorials/os-holepunch-flagclip.webp",
            "kind": "gif",
            "badge": "GIF · PERFURADOR",
            "caption": "Perfurador de Orbes de Ronda em tempo real: perfura círculos Tekken 8, janelas em cápsula ou losangos 100% transparentes diretamente no teu PNG sem voltar a abrir o Photoshop!"
          }
        ],
        "what": "Editor de estilo sensível ao contexto: clica numa camada de Texto para afinar tipos de letra, cores e contornos; clica numa Bandeira/Personagem para a recortar ao píxel na silhueta da tua Asa ou cortar cantos diagonais; ou clica numa camada de Arte para perfurar orifícios transparentes para os Orbes de Ronda!",
        "controls": [
          {
            "name": "🔤 Tipos de Letra e + Carregar Tipo de Letra (.TTF/.OTF/.WOFF2)",
            "desc": "Escolhe qualquer tipo de letra de transmissão integrado, tipo de letra personalizado do PC ou incorpora um tipo de letra diretamente no teu pack de overlay. O Auto-Fit mantém legíveis até os tags mais longos."
          },
          {
            "name": "🎭 Recortar pela Arte da Asa (Máscara de Recorte Photoshop)",
            "desc": "Seleciona uma camada de Bandeira/Avatar e ativa esta opção: a bandeira ajusta-se ao píxel dentro das curvas e contornos do PNG da tua Asa, com Margem Interior (Inset) opcional de 1–10 px."
          },
          {
            "name": "✂️ Predefinições de Corte e Editor de 4 Cantos no Canvas",
            "desc": "Inclina bandeiras com precisão (Lâmina / \\, Trapézio, Chevron, Hexágono) OU clica em «✂️ Editar 4 Cantos no Canvas» para arrastar cada canto livremente (espelha automaticamente P1 ⇄ P2!)."
          },
          {
            "name": "🕳️ Recortes de Orbes de Ronda (Perfurador)",
            "desc": "Seleciona qualquer camada de Asa/Arte para perfurar orifícios 100% transparentes (Tekken 8 3 ○, Janela Cápsula T8, SF6 2 ○, Losango, Quadrado) com deslizadores em direto de X/Y/Raio/Espaçamento — zero retrabalho no Photoshop!"
          },
          {
            "name": "🎬 Animação de Entrada OBS e 💾 Guardar Overlay",
            "desc": "Escolhe como o teu scorebar entra no OBS (Asas + Queda Central, Abertura Central, Queda Superior, Zoom Pop), testa com ▶ Intro e clica em 💾 Guardar Overlay para atualizar o teu cartão em direto."
          }
        ]
      },
      {
        "id": "os-lienzo-pruebas",
        "icon": "🖥️",
        "shortTitle": "Canvas, Preto/Branco e Testes",
        "title": "Barra do Canvas: Fundos de Contraste Preto e Branco, Guias e Testes de Esforço",
        "badge": "VERIFICAÇÃO DE QUALIDADE",
        "media": [
          {
            "src": "/assets/tutorials/os-contrast-backdrops.webp",
            "kind": "gif",
            "badge": "GIF · CONTRASTE E GUIAS",
            "caption": "Alterna Tekken 8 → Branco Sólido → Preto Sólido → Guias Seguras do HUD (com orbes de ronda ciano) → Recorte do HUD Superior em 1 clique sem alterar o Jogo de Destino guardado!"
          }
        ],
        "what": "A barra de inspeção em direto logo acima do canvas 1920×1080 para verificares alinhamento, rebordos alfa, contraste e casos-limite de combate antes de entrares em direto na transmissão.",
        "controls": [
          {
            "name": "🖼️ Fundo (7 Jogos + Transparente + ⬛ Preto + ⬜ Branco)",
            "desc": "Testa sobre qualquer um dos 7 jogos de luta reais, Grelha Transparente para verificar canal alfa ou Preto Sólido / Branco Sólido para validar sombras, brilhos e contraste do texto. Os fundos utilitários NUNCA substituem o Jogo de Destino do teu overlay."
          },
          {
            "name": "🔍 Recorte do HUD Superior e 📐 Guias HUD",
            "desc": "Recorte do HUD Superior faz zoom profundo na faixa superior do scorebar para alinhamento ao píxel; Guias HUD sobrepõe caixas vermelhas do HUD do jogo + círculos ciano dos orbes de ronda."
          },
          {
            "name": "🪞 Espelho ON · 🧲 Íman · ✏️ Nome Longo · ⚡ +1 FX",
            "desc": "Espelho mantém P1⇄P2 simétricos; Íman alinha bordas e centros magneticamente; Nome Longo testa o limite do Auto-Fit com tags enormes; +1 FX testa em direto as animações de salto de pontuação."
          },
          {
            "name": "🔥 Testar MP · 🏷️ Testar Evento · 🎙️ Testar Comentadores · ▶ Intro",
            "desc": "Interruptores de pré-visualização no canto superior direito para acionar emblemas de Match Point, Barra de Evento inferior, placa de Comentadores e animação completa de entrada OBS quando quiseres."
          }
        ]
      },
      {
        "id": "os-modo-pro",
        "icon": "🛠️",
        "shortTitle": "Modo Pro, WebM e .jsx",
        "title": "Modo Pro (Camadas): Z-Index Manual, WebM Transparente, CSS e .jsx do Photoshop",
        "badge": "AVANÇADO · OPCIONAL",
        "media": [
          {
            "src": "/assets/tutorials/os-pro-mode.jpg",
            "kind": "img",
            "badge": "MODO PRO · CAMADAS",
            "caption": "Modo Pro de 3 colunas: pilha completa de Camadas da frente para trás à esquerda, canvas 1080p em direto ao centro e Inspetor completo de Camada / Mistura / Condição / CSS à direita."
          }
        ],
        "what": "Editor completo de camadas em 3 colunas para motion designers e utilizadores avançados. Nunca ÉS obrigado a usá-lo para scorebars PNG normais — alterna entre ✨ Modo Fácil e 🛠️ Modo Pro a qualquer momento sem perderes nada.",
        "controls": [
          {
            "name": "+ 🎬 Vídeo WebM (VP9 Alpha)",
            "desc": "Carrega animações WebM transparentes em ciclo ou acionadas na entrada (molduras luminosas, barras de energia, faíscas) diretamente no teu scorebar."
          },
          {
            "name": "+ ▭ Placa de Forma / + 🔤 Texto / + 🏳️ Bandeira / + 🎨 Personagem",
            "desc": "Adiciona camadas extra ilimitadas com X/Y/W/H/Z/Inclinação/Rotação/Opacidade exatos, mais de 30 associações de dados em direto, 28 condições de visibilidade (ex.: apenas se P1 estiver em Winners [W]) e Modos de Mistura."
          },
          {
            "name": "Separador 🎨 Overlay e CSS",
            "desc": "Escreve regras CSS personalizadas com âmbito isolado ou inspeciona tipos de letra personalizados incorporados e miniaturas de pré-visualização."
          },
          {
            "name": "🧩 Export_to_FGC_Scorebars.jsx (Script Photoshop)",
            "desc": "Script de 1 clique para o Adobe Photoshop: coloca o prefixo p1_, p2_, center_, text_ nas camadas e executa Ficheiro → Scripts → Procurar para exportar automaticamente cada peça + manifest.json."
          }
        ]
      },
      {
        "id": "os-usar-compartir",
        "icon": "🚀",
        "shortTitle": "Em Direto e .fgcpack.zip",
        "title": "Entrar em Direto em Scorebars, Compatibilidade com Style Studio e Partilhar .fgcpack.zip",
        "badge": "EM DIRETO EM SCOREBARS · PARTILHÁVEL",
        "media": [
          {
            "src": "/assets/tutorials/os-marcadores-live.jpg",
            "kind": "img",
            "badge": "EM DIRETO EM SCOREBARS",
            "caption": "Paridade com predefinições nativas em Scorebars: arrasto unificado do grupo Asa P1, cores independentes por peça em direto (asas escuras + luvas em gradiente), etiqueta ciano da peça selecionada, reposição individual com ✕ e 💾 Guardar em Personalizado."
          }
        ],
        "what": "Como colocar o teu overlay personalizado em direto no OBS em 2 cliques, controlá-lo dentro de Scorebars exatamente como uma predefinição integrada (arrasto coeso de grupo, cores independentes por peça, restauro de fábrica em 1 clique, 💾 Guardar em Personalizado) e partilhá-lo como ficheiro portátil .fgcpack.zip.",
        "controls": [
          {
            "name": "✋ Arrasto Coeso de Grupo (Paridade com Predefinições Nativas)",
            "desc": "Arrastar QUALQUER peça de P1 move TODA a Asa P1 em conjunto (arte + luva + bandeiras + nome + pontuação) com Espelho em direto para P2 (mantém Alt premida para 1 lado; duplo clique para voltar a 0,0) — sem nunca alterar a disposição guardada no Estúdio!"
          },
          {
            "name": "🎨 Cores Independentes por Peça em Direto + ✕ e ↺ Repor Substituições",
            "desc": "Cada peça gráfica visível tem a sua própria etiqueta de cor em direto (clicar numa peça na pré-visualização destaca a respetiva etiqueta a ciano). Altera a cor de UMA só peça mesmo por cima de uma paleta Gradiente/Sólida do Style Studio sem contaminar peças irmãs; limpa peças individuais com ✕, copia P1 → P2 ou vê a arte original sem tingimento com ↺ Arte Original."
          },
          {
            "name": "↺ Restauro Seguro de Fábrica (Voltar a Clicar no Cartão ou Repor Tema)",
            "desc": "Os ajustes e arrastos em direto mantêm-se temporários e seguros durante uma transmissão. Voltar a clicar no teu cartão Personalizado em Designs → Personalizado (ou clicar em ↺ Repor Tema / ↺ Repor Pos.) restaura de imediato a disposição e cores guardadas no Overlay Studio."
          },
          {
            "name": "💾 Guardar em Personalizado (✓ Substituir Personalizado?)",
            "desc": "Adoraste a combinação em direto que afinaste dentro de Scorebars? Clica duas vezes em 💾 Guardar em Personalizado (confirmação de segurança em 2 cliques) para guardar permanentemente as cores das peças, gradientes do Style Studio, posições arrastadas e tipos de letra no teu overlay personalizado, sem QUALQUER salto visual e com atualização instantânea da miniatura na barra lateral!"
          }
        ],
        "steps": [
          "Clica em «💾 Guardar Overlay» no Overlay Studio para que a tua disposição inicial e miniatura de pré-visualização em direto fiquem guardadas em data/custom-overlays/.",
          "Vai a Scorebars → barra lateral Designs → clica na etiqueta de filtro «🎨 Personalizado» → clica em «▶ Usar» no cartão do teu overlay. Pronto! O OBS atualiza de imediato na tua Fonte de Navegador normal http://localhost:8787/.",
          "Afina livremente em direto em Scorebars: arrasta Asas/Centro completos como blocos coesos, aplica paletas/gradientes/FX do Style Studio e substitui peças individuais em «🎨 Cores de Peças Personalizadas em Direto».",
          "Se quiseres conservar os teus ajustes em direto de forma permanente, clica em «💾 Guardar em Personalizado» → «✓ Substituir Personalizado?». Se estiveste apenas a experimentar, volta a clicar no teu cartão Personalizado ou em «↺ Repor Tema» para regressar de forma limpa ao estado de fábrica!",
          "Partilha ou faz cópia de segurança do teu pack quando quiseres: clica em «📤 Exportar .zip» para transferir um ficheiro portátil .fgcpack.zip (com todos os PNGs, WebMs, tipos de letra e estilos guardados) que qualquer pessoa instala em 1 clique através de «📥 Importar .zip»."
        ],
        "tips": [
          "Seguro entre atualizações: os teus overlays personalizados vivem em data/custom-overlays/ e NUNCA são eliminados quando atualizas o FGC Open Scorebars.",
          "Lembra-te: o posicionamento individual de cada peça vive dentro do Overlay Studio; o arrasto em Scorebars move blocos coesos inteiros tal como nas predefinições nativas."
        ]
      }
    ]
  }
];

  const PT_ENGINE_UI = {
  "modalTitle": "FGC Open Scorebars — Centro de Tutoriais Interativo",
  "homeBtn": "🏠 Visão Geral e Todos os Módulos",
  "searchPlaceholder": "🔍 Pesquisar controlos, OBS, Style Studio, 2×2, Pools, Sincronizar Dados...",
  "modulesHeading": "MÓDULOS",
  "tocHeading": "NESTE TUTORIAL",
  "what": "O que é?",
  "purpose": "Para que serve?",
  "steps": "Como usar (passo a passo)",
  "modifies": "O que modifica?",
  "when": "Quando usar",
  "controls": "Controlos Reais e Submenus",
  "tips": "Conselhos e Boas Práticas",
  "warnings": "Avisos e Notas Importantes",
  "copy": "Copiar",
  "copied": "Copiado!",
  "homeHeroTitle": "Domina o FGC Open Scorebars sem Adivinhar",
  "homeHeroDesc": "Cada módulo abaixo está documentado diretamente a partir dos controlos reais da aplicação — com o Guia Completo de Torneio do Início ao Fim, esquemas de configuração da Fonte de Navegador no OBS Studio, guias do Style Studio e exemplos práticos.",
  "homePlaybookCta": "🎬 Começa Aqui: Guia Completo de Torneio e Transmissão →",
  "openModule": "Abrir Tutorial →",
  "searchTitle": "Resultados da Pesquisa",
  "searchEmpty": "Nenhum tópico do tutorial correspondeu a essa pesquisa. Experimenta palavras-chave como OBS, Style Studio, Desvanecimento de Bandeira, 2×2, Pools, Round Robin, Sincronizar Dados ou Presets.",
  "clearSearch": "Limpar Pesquisa",
  "backHome": "← Todos os Tutoriais",
  "startTour": "🎯 Iniciar Visita Guiada",
  "prevMod": "← Anterior:",
  "nextMod": "Seguinte →",
  "closeTip": "Fechar Tutorial (o trabalho no teu painel permanece intacto)",
  "checkReady": "Pronto",
  "topicsCount": "tópicos",
  "checklistTitle": "Lista de Verificação Pré-Transmissão",
  "clickToEnlarge": "Clica para ampliar o esquema",
  "stepCount": "passos"
};

  const PT_TOURS = {
  "ui": {
    "stepOfTemplate": "Passo {i} de {n}",
    "prev": "← Ant.",
    "next": "Seguinte →",
    "finish": "✅ Concluir Visita",
    "fullGuide": "📖 Guia Completo e OBS",
    "close": "Sair da visita (Esc)",
    "keysHint": "Teclas ← / → · Esc para sair"
  },
  "tours": {
    "scorebars": {
      "name": "Visita Guiada de Scorebars",
      "steps": [
        {
          "idx": 0,
          "title": "Pré-visualização em Direto e Edição Direta",
          "body": "Pré-visualiza a tua Scorebar transparente 1920×1080 sobre simulações reais de gameplay (Tekken 8, SF6, 2XKO, Smash...). Usa 🎯 Editar para clicar nos elementos, ✋ Arrastar para reposicionar, 🪞 Espelhar para simetria, 📐 Guias para margens de HUD e ⬇ PNG para exportar.",
          "tip": "A simulação de gameplay atrás da Scorebar existe apenas no painel — NUNCA aparece no OBS."
        },
        {
          "idx": 1,
          "title": "108 Designs de Scorebar (10 Jogos · 1v1 e 2v2)",
          "body": "Explora 108 designs calibrados para o HUD em 10 jogos de luta (incl. Tekken 8, SF6, 2XKO, CotW, Smash, Avatar, MK1, DBFZ, UMvC3 e GGST) + 🎨 Overlays personalizados do Overlay Studio. Todos os designs incluem Auto-Fit automático para nomes longos e podes clicar em 💾 Guardar a qualquer momento para preservar o teu aspeto personalizado.",
          "tip": "Selecionar um design oficial carrega as predefinições de fábrica — guarda primeiro os teus ajustes em ★ Os Meus Presets!"
        },
        {
          "idx": 2,
          "title": "Gaveta de Matches Sincronizados e ⏮ Ant. / ⏭ Seg.",
          "body": "Quando um torneio (Start.gg, Challonge, Parry.gg ou Demo) está sincronizado, clica nesta barra para abrir uma lista visual de cartões filtrada por 📺 Stream, 🔥 Abertos, ✅ Concluídos ou 📋 Todos. Usa ⏮ Ant. para regressar ao match anterior com a pontuação exata reposta!",
          "tip": "Carregar um match de torneio NUNCA substitui o design nem as cores da tua Scorebar."
        },
        {
          "idx": 3,
          "title": "Painel de Match e Barra Rápida de Jogo / Packs de Personagens",
          "body": "Os teus controlos de match em direto: Patrocinador/Tag, Nome do Jogador, 💾 Guardar na BD, 252 bandeiras de País + 3.148 de Região + 8 Pirata/Meme, [W]/[L], menu pendente limpo de «Personagem» (sincronizado em direto com a barra rápida Jogo Ativo / Pack logo abaixo e o separador 📦 Packs de Personagens!), Pontuação +1/-1, ⇄ Trocar Lados, Formato e @Handle em linha.",
          "tip": "Atalhos de teclado com o painel focado: Alt+1 / Alt+2 (+1 ponto), Alt+S (Trocar), Alt+R (Repor 0-0), Alt+H (Mostrar/Ocultar)."
        },
        {
          "idx": 4,
          "title": "Controlo de Round → Team Battle (+1/−1 e Match Point de Equipa)",
          "body": "Diretamente dentro de Controlo de Round podes Mostrar/Ocultar a placa Team Battle Scoreboard EM DIRETO em tempo real, adicionar/remover pontos de equipa com 1 clique (+1 / −1) e ativar o Match Point da Equipa A / Equipa B de forma independente em modo Auto, Manual ou Desligado!",
          "tip": "O teu painel normal P1 / Controlo de Round / P2 permanece 100% acessível mesmo enquanto o Team Battle está ativo!"
        },
        {
          "idx": 5,
          "title": "Submenu Dedicado: 🛡️ Team Battle Scoreboard (6 Layouts e 9 Zonas)",
          "body": "Personaliza a placa coletiva de forma independente: 6 Layouts de Transmissão, 3 modos de harmonia visual (combina automaticamente com a Scorebar ativa!), um mapa de reposicionamento de 9 Zonas (3×3, predefinido em ⬇ Inferior Centro) + arrasto direto com o rato na pré-visualização, Fontes personalizadas do PC, Superfície/Cores e efeitos de Match Point.",
          "tip": "Usa ⬇ Inferior Centro ao jogar Tekken 8 ou SF6 para que as barras de vida superiores fiquem 100% livres — cada edição atualiza o OBS em direto e em tempo real!"
        },
        {
          "idx": 6,
          "title": "Style Studio → Cores e Superfície",
          "body": "Bem-vindo ao Style Studio de Scorebars! Aqui em Cores e Superfície ativas Cores Personalizadas, mudas de material (Gradiente, Sólido, Vidro Fosco, Metálico, Fundo do Tema), aplicas paletas com 1 clique e afinas as cores de P1, P2, Centro e Texto de forma independente.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Style Studio → Fontes e Fontes do PC",
          "body": "Escolhe fontes separadas para os Nomes e os algarismos da Pontuação, ajusta Escala, Espaçamento, Maiúsculas, Inclinação e Sombra — ou carrega a tua própria fonte de torneio .TTF/.OTF/.WOFF2 para que funcione globalmente em Scorebars, VS Splash, Brackets e Resultados.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "Style Studio → Forma e Geometria de HUD",
          "body": "Afina cada milímetro da Scorebar: Escala global, Abertura das Asas, Altura da Barra, Inclinação da Lâmina, dimensões/estilo da Placa Central de Round, 6 estilos de Integração de Bandeira e o emblema automático de Match Point.",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "Style Studio → Desvanecimento de Bandeira e Bandeira ↔ Logótipo de Equipa",
          "body": "Modela a forma como as bandeiras de país/região de fundo se fundem nas placas dos jogadores com uma pequena pré-visualização P1/P2 em direto — e expande em baixo o submenu recolhível «🏷️ Bandeira ↔ Logótipo de Equipa / Patrocinador» para alternar tags de jogadores correspondentes (ex.: UYU) com logótipos locais em data/branding/!",
          "tip": ""
        },
        {
          "idx": 10,
          "title": "Style Studio → FX, Score Pop e Entrada no OBS",
          "body": "Configura o atraso automático de entrada de cena no OBS (ideal para sincronizar com transições Stinger do OBS!), efeitos acumuláveis de Brilho/Reflexo/Contorno, Texturas de Superfície e animações Score Pop «+1 Ponto» com botões ▶ Testar instantâneos.",
          "tip": ""
        },
        {
          "idx": 11,
          "title": "Style Studio → Os Meus Presets e Cópia de Segurança JSON",
          "body": "Guarda o estilo visual completo da tua Scorebar + posições arrastadas, ou Exporta/Importa ficheiros JSON para partilhar com coorganizadores. Para pacotes combinados em TODOS os 4 módulos visuais, usa «📦 Os Meus Presets» no cabeçalho superior.",
          "tip": ""
        },
        {
          "idx": 12,
          "title": "Comentadores e Barra de Evento (Barras Inferiores)",
          "body": "Configura a tua Barra de Evento (Título, Subtítulo, Ticker, Event Logo Studio) e até 3 Comentadores com @Handles e funções — protegidos automaticamente contra sobreposição entre si ou sobre os HUD inferiores de Smash.",
          "tip": ""
        },
        {
          "idx": 13,
          "title": "Áudio Seguro para OBS e SFX Personalizados",
          "body": "16 SFX integrados de jogos de luta, carregamento de áudio personalizado (MP3/WAV/OGG), 8 acionadores automáticos, Mesa de Sons em direto, packs por preset, SFX de assinatura por jogador e 3 modos de encaminhamento OBS (zero eco duplo!).",
          "tip": "Lembra-te de marcar «Controlar áudio via OBS» na tua Fonte de Navegador no OBS Studio."
        },
        {
          "idx": 14,
          "title": "URLs do OBS, Live Dock Configurável (/dock.html) e QR Móvel",
          "body": "Copia todos os 5 URLs de Fonte de Navegador do OBS (1920×1080), configura os blocos visíveis no compacto OBS Live Dock (/dock.html — Fila, Jogadores Guardados, @Handle, Bandeiras de País + Região e controlos do Carrossel de Brackets) ou lê o código QR offline num telemóvel ou tablet na tua rede Wi-Fi local!",
          "tip": "Precisas de capturas passo a passo do OBS? Clica em «📖 Guia Completo e OBS» logo abaixo!"
        }
      ]
    },
    "vs": {
      "name": "Visita Guiada de VS Splash",
      "steps": [
        {
          "idx": 0,
          "title": "Pré-visualização: VS 1v1, Matchups 2×2 e 🛡️ Team Battle",
          "body": "Alterna facilmente entre ⚔️ VS 1v1 (introdução de match individual), 🧩 Matchups 2×2 (quadro Top 8 de 4 matches) e 🛡️ Team Battle (plantéis completos das equipas + match FT ativo). Clica diretamente em qualquer elemento no canvas para o selecionar e editar, arrasta retratos ou exporta um PNG 1080p!",
          "tip": "Os 3 modos mantêm as respetivas definições visuais de forma independente — e o Team Battle pré-visualiza localmente sem tocar no OBS em direto até clicares em Publicar!"
        },
        {
          "idx": 1,
          "title": "54 Designs VS Integrados (Adaptam-se a 1v1, 2×2 e Team Battle!)",
          "body": "Escolhe entre 54 designs de transmissão nas categorias Arcade, Tekken, Esports, Anime e Minimal. Cada design adapta-se automaticamente não só a 1v1 e 2×2, mas também a 🛡️ Team Battle quando clicas nele em modo Team Battle!",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Seletor Visual de Matches VS Sincronizados",
          "body": "Abre esta gaveta para escolher qualquer match sincronizado do torneio (Stream / Abertos / Concluídos / Todos) e enviá-lo para o VS Splash 1v1 (sem tocar na tua Scorebar em direto!) ou clica em 🧩 Aplicar Top 8 (2×2) para preencher o quadro de 4 matches.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "VS Style Studio → Fundo e Padrões",
          "body": "Toda a personalização visual de VS vive aqui no VS Style Studio! Fundo controla o Modo de Fundo (Tema / Personalizado / Transparente), as cores divididas de P1/P2, a geometria da divisão (1v1) e os padrões animados.",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "VS Style Studio → Quadro 2×2 (4 Matches do Top 8)",
          "body": "Editor dedicado a Matchups 2×2: escolhe presets de ronda (Abertura do Top 8, Quartos, Finais ou 4 Slots Personalizados), gera 8 personagens aleatórias, afina cores de cartões/colunas e enquadra todos os 8 retratos globalmente ou individualmente (arrasto + roda do rato na pré-visualização!).",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "VS Style Studio → Moldura e Faixas de Contorno nos 4 Lados",
          "body": "Personaliza estilos de moldura exterior (dentes arcade, cantos cyber, ouro duplo, tubo néon...) e adiciona Faixas de Contorno Estilizadas animadas opcionais em Cima, Baixo, Esquerda ou Direita com cores duplas P1/P2.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "VS Style Studio → Divisória e Emblema VS (1v1)",
          "body": "Estiliza a linha divisória central animada (fita em X, fluxo chevron, feixe de energia, relâmpago, inclinação, velocidade) e o Emblema VS central (alado, diamante, hexágono, explosão de banda desenhada, texto personalizado, escala e brilho).",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "VS Style Studio → Placas e Bandeiras (1v1)",
          "body": "Personaliza as placas de nome dos jogadores (superfície, inclinação, alinhamento, tamanho), reordena elementos internos (Pontuação, Avatar, Bandeiras) e funde bandeiras de país/região nos fundos das placas com o Flag-BG Studio.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "VS Style Studio → Personagens, Enquadramento Global Duplo e Palmarés/Histórico",
          "body": "Usa a caixa 🌐 Ambas as Personagens (P1 + P2 Global) para ajustar Zoom (50%–260%), Horizontal X Espelhado/Paralelo, Vertical Y e Inversão para ambos os lutadores de uma vez, carrega Imagens 1v1 Personalizadas ou muda para o separador 🏅 Palmarés e Histórico para resultados de carreira com logótipos de eventos Start.gg e sets V/D do torneio em direto!",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "VS Style Studio → 240+ Packs de Jogos, Importação de Pasta em Massa e Packs Personalizados",
          "body": "Transfere packs offline para mais de 240 jogos oficiais, carrega PNGs individuais personalizados, clica em 📁 Importar Pasta para importar em massa pastas inteiras de personagens ou cria Packs Personalizados locais reutilizáveis no VS 1v1, 2×2, Resultados e Scorebar!",
          "tip": ""
        },
        {
          "idx": 10,
          "title": "Modo Team Battle → Visão Geral, Match Ativo e Clicar para Selecionar",
          "body": "Em modo 🛡️ Team Battle, alterna entre 📋 Visão Geral (plantéis completos Equipa A vs Equipa B + pontuação coletiva) e ⚔️ Match Ativo (match FT 1v1 atual com a faixa de pontuação coletiva no topo). Clica diretamente em QUALQUER elemento na pré-visualização (Cabeçalho, Equipa A/B, Pontuação, Cartões, Fundo) ou usa os chips rápidos abaixo para saltar logo para o respetivo editor!",
          "tip": "As alterações pré-visualizam-se localmente a 60fps — o OBS em direto fica 100% seguro até clicares em 🚀 Publicar!"
        },
        {
          "idx": 11,
          "title": "Team Battle → 1️⃣ Match (Duas Pontuações), 2️⃣ Equipas e 3️⃣ Histórico",
          "body": "O Team Battle gere DUAS pontuações independentes: (1) Pontuação Coletiva da Equipa no topo (matches vencidos por cada equipa) e (2) Pontuação FT Individual abaixo (+1/-1 para os jogadores ativos). Quando um FT termina, clica em ✅ Registar Resultado do Match para atribuir o ponto à equipa e repor automaticamente o próximo FT a 0–0! Edita equipas/bandeiras/logótipos/suplentes em 2️⃣ Equipas, corrige erros sem duplicados em 3️⃣ Histórico e envia para emissão com 🚀 Publicar.",
          "tip": "Os dados são partilhados automaticamente entre Scorebars e VS Splash — nunca introduzas equipas nem pontuações duas vezes!"
        },
        {
          "idx": 12,
          "title": "Team Battle → 4️⃣ Design, 🏳️ Fundo de Bandeiras, Escala de Cartões e Fontes do PC",
          "body": "Dentro de 4️⃣ Design e Cores tens 5 subestúdios organizados: 🎨 Temas e Sincronização de 48 Designs VS, 🏳️ Fundo Animado de Bandeiras de Equipa (bandeiras/logótipos duplos com Fade In/Out suave e 5 layouts), 📐 Escala Real de Cartões, Geometria e Arrasto Direto na Pré-visualização, 🔤 Tipografia Global e por Elemento com Fontes Personalizadas do PC (.TTF/.OTF ou fonte local do Windows) e 🔥 Match Point e Presets! Além disso, ⬇ Exportar PNG captura uma imagem Team Battle 1920×1080 exata 1:1 sem tocar no OBS em direto.",
          "tip": ""
        }
      ]
    },
    "brackets": {
      "name": "Visita Guiada de Brackets",
      "steps": [
        {
          "idx": 0,
          "title": "4 Vistas e Modo OBS 🛡️ Rascunho vs ⚡ Live",
          "body": "Alterna entre 🏆 Bracket, 📊 Pools, 📋 Classificação e 👥 Inscritos. Em modo 🛡️ Rascunho navegas em segurança sem interromper o OBS em direto até clicares em 🚀 Enviar para o OBS; muda para ⚡ Live se quiseres que cada ação atualize o OBS de imediato!",
          "tip": "Usa ↻ Sincronizar Todas as Vistas para atualizar as 4 vistas no OBS de uma só vez (ótimo ao usar cenas OBS separadas!)."
        },
        {
          "idx": 1,
          "title": "Barra Contextual (Top 8 / 16 / 32 e Filtros)",
          "body": "Esta barra adapta-se automaticamente à vista ativa: Top 8/16/32 + Winners/Losers + Origem de Pool em Bracket; Todas as Pools / Pool Individual (Tabela Round Robin + Matches OU Árvore de Eliminação) em Pools; Corte/Páginas/Deslocação em Classificação; Colunas e Auto-Scroll GPU em Inscritos.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "17 Designs de Broadcast para Brackets",
          "body": "Alterna entre 17 layouts de esports distintos (CPT, EVO, TWT, EWC, Glass, SF6, Smash...) com escala predefinida mais nítida de 100% (até 180%) e Auto-Fit Universal — os teus dados de bracket, pools e classificação ficam sempre intactos.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Modo de Apresentação Autónomo / Carrossel",
          "body": "Cria uma lista de reprodução de intervalo em ciclo que alterna entre Inscritos (com espera pelo fim da deslocação), Pools (Atual / Todas / Selecionadas), Classificação e Bracket através de presets de 1 clique (Pré-Show, Fase de Grupos, Fase Final). Funciona de forma autónoma no OBS e pode ser posta em pausa ou avançada em direto a partir do Painel ou do OBS Live Dock!",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Dados Operacionais: Slots de Matches do Top 8",
          "body": "Edita manualmente qualquer um dos 11 matches do Top 8 (jogadores, bandeiras, pontuações, estado, vencedor), envia um match diretamente para a Scorebar ou VS 1v1, ou marca 🔒 Bloquear para proteger uma edição manual durante ressincronizações do torneio.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Dados Operacionais: Pools e Pool Individual / Árvore",
          "body": "Inspeciona ou ajusta manualmente tamanhos de grupos (4, 5, 6, 8+ jogadores), registos V-D e estados de apuramento. As Pools Round Robin apresentam uma tabela de classificação limpa + calendário de rondas; as Pools de eliminação desenham uma verdadeira Árvore de Bracket da Pool.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Dados Operacionais: Lista Ilimitada de Inscritos",
          "body": "Apresenta TODOS os inscritos do torneio (64, 128, 256+ sem qualquer limite!) com colunas configuráveis, filtros por Pool/Estado/Pesquisa, velocidade e pausas do auto-scroll GPU suave e o URL dedicado do OBS /brackets?mode=entrants.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Style Studio de Brackets → Cores e Superfície",
          "body": "Toda a personalização visual de Brackets está unificada dentro de ✨ Style Studio! Aqui em Cores e Superfície escolhes Tema / Gradiente Personalizado / Transparente (para câmaras no OBS atrás do bracket) e substituis cada cor da paleta.",
          "tip": ""
        },
        {
          "idx": 8,
          "title": "Style Studio de Brackets → Fontes e Layout",
          "body": "Escolhe fontes para Cabeçalho e Corpo (incl. fontes personalizadas do PC!), Escala de Texto (76%–180%), Estilo de Cabeçalho, Geometria de Células de Match (Reto, Chanfrado, Angular, Vidro, Arredondado) e estilo e espessura das Linhas de Ligação.",
          "tip": ""
        },
        {
          "idx": 9,
          "title": "Style Studio de Brackets → FX e Identidade do Evento",
          "body": "Usa ✨ Padrão e FX para fundos animados e coreografia de entrada, e aqui em 🏷️ Identidade e Exibição personaliza Títulos, Ticker, Event Logo Studio e escala, além da visibilidade de Bandeiras/ISO/Seeds/Patrocinadores.",
          "tip": ""
        }
      ]
    },
    "results": {
      "name": "Visita Guiada de Resultados",
      "steps": [
        {
          "idx": 0,
          "title": "Pré-visualização, Winner 1P, 4 Formatos (16:9 / 4:5 / 1:1 / 9:16) e Enquadramento",
          "body": "Ativa 👑 Winner 1P para uma montra do Campeão individual, alterna entre 16:9 (OBS), 4:5 (Feed), 1:1 (Quadrado) e 9:16 (Stories/Shorts), arrasta QUALQUER retrato de personagem + roda do rato para zoom e exporta PNGs nativos de alta resolução!",
          "tip": ""
        },
        {
          "idx": 1,
          "title": "38 Designs de Resultados e Winner 1P em 13 Layouts",
          "body": "Filtra 38 modelos (👑 Winner 1P, Majors, SF6, Tekken, Anime, Minimal, 📱 Redes Sociais, ★ Os Meus Presets) que abrangem Montra de Campeão, Top 8, Top 4, Pódio 3, Escada, Editorial e Vinhetas de Banda Desenhada.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Ligação em Direto à Classificação do Torneio",
          "body": "Obtém classificações PROVISÓRIAS ou FINAIS de Top 8 / Top 12 em direto a partir do Start.gg ou Challonge — sem nunca alterar os teus Brackets ou a Scorebar, e preserva 100% do enquadramento dos teus retratos!",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Dados Operacionais: Jogadores, Equipas Multipersonagem e Fundos de Bandeira",
          "body": "Ajusta todos os 8 renders de uma vez com Enquadramento Global de Imagem, ativa Mostrar Top 12 (9.º × 4), edita nomes/bandeiras/personagens/@handles ou clica em 🎯 em qualquer linha para adicionar Equipas Multipersonagem (2v2/3v3 como KOF/DBFZ/UMvC3), Fundos de Cartão com Bandeira de País/Meme com opacidade e enquadramento individual de cartão!",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Style Studio de Resultados → Layout e Informação",
          "body": "Bem-vindo ao Style Studio de Resultados! Aqui em Layout e Informação alinhas os dados do jogador, adicionas véus de contraste legíveis, posicionas os emblemas de classificação 1ST–8TH, afinas o espaçamento dos cartões e usas presets de 1 clique da Janela de Arte da Personagem (Grande Plano / Corpo Inteiro / Larga à Esquerda).",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Style Studio de Resultados → Formas e Cores",
          "body": "Substitui qualquer uma das 12 arquiteturas de layout, escolhe formas de cartões e contornos animados, personaliza o Fundo (Tema / Personalizado / Transparente), Cor de Destaque e Ouro de Campeão, e ativa/desativa Coroa, Patrocinador, Handles, Seed e Inscritos.",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Style Studio de Resultados → FX e Padrão",
          "body": "Coreografa animações de entrada escalonadas (com atraso em ms entre cartões), brilhos ambientes, movimento subtil em repouso dos cartões e padrões de fundo animados.",
          "tip": ""
        },
        {
          "idx": 7,
          "title": "Style Studio de Resultados → Cabeçalho e Pack de Renders",
          "body": "Define Título do Evento, Subtítulo, contagem de Inscritos, Data/Rodapé, escolhe/dimensiona o Logótipo do Evento através do Event Logo Studio e seleciona que Jogo e Pack de Renders de Personagens alimentam o gráfico.",
          "tip": ""
        }
      ]
    },
    "tournaments": {
      "name": "Visita Guiada de Torneios",
      "steps": [
        {
          "idx": 0,
          "title": "Barra de Sincronização Global (Camada 1 vs OBS em Direto)",
          "body": "🔄 Sincronizar Dados transfere o teu torneio para o armazenamento interno da Camada 1 SEM alterar os overlays do OBS em direto! Quando estiveres pronto, clica uma vez em 🚀 Aplicar ao OBS, ou em 🧹 Limpar ao mudar de evento.",
          "tip": ""
        },
        {
          "idx": 1,
          "title": "Ligar Start.gg, Challonge, Parry.gg ou Demo",
          "body": "Escolhe Start.gg, Challonge, Parry.gg (compatível com URLs públicos e _manage + eventos por iniciar) ou Demo, cola o URL do evento e o token da API (apenas em RAM por predefinição, a menos que marques Guardar Token no PC) e clica em 🔌 Ligar e Importar. A Sincronização Automática de Jogo deteta o jogo automaticamente nos 4 overlays!",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Fluxo Guiado de 4 Passos para Organizadores",
          "body": "Segue os 4 passos numerados do início ao fim: 1 · Importar Torneio → 2 · Preparar Overlays do OBS (🚀 Carregar nos Overlays preserva todos os designs!) → 3 · Gerir Matches em Direto → 4 · Mudar / Fechar Evento (🧹 reposição atómica limpa com 0% de fugas de cache!).",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Fila de Stream, Filtros e Carregamento de Matches em 1 Clique",
          "body": "Muda de evento se o teu torneio tiver vários jogos, filtra sets por Fila de Stream / Abertos / Concluídos / Todos, pesquisa qualquer jogador e clica em ▶ Carregar na Scorebar ou ⚔️ VS. Usa ⏮ Ant. na barra do match ativo se alguma vez precisares de voltar atrás!",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Gestor de Seeding e Fases",
          "body": "Alterna entre Seed Inicial do Evento e Seed da Fase, ativa/desativa a visibilidade de seeds em Scorebar / VS Splash / Resultados, pesquisa todos os inscritos e clica em Sincronizar Seeds P1/P2 em Direto a qualquer momento.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Histórico de Matches e Frente a Frente em Direto (H2H)",
          "body": "Regista automaticamente os sets guardados, exibe a pontuação Frente a Frente em direto do teu confronto atual P1 vs P2 (e envia-a para o VS Splash) e permite-te exportar o registo de matches do evento em JSON ou CSV.",
          "tip": ""
        }
      ]
    },
    "overlay-studio": {
      "name": "Visita Guiada do Overlay Studio",
      "steps": [
        {
          "idx": 0,
          "title": "Hub do Estúdio e Seletor de Âmbito",
          "body": "Bem-vindo ao Overlay Studio! A partir deste Hub crias novas Scorebars Personalizadas, mudas de módulo (Resultados / Top 8 brevemente), transferes Referências Base 1080p para os 7 jogos e abres ou geres todos os teus overlays guardados.",
          "tip": "Começa por carregar APENAS o PNG da tua Asa P1 — o Overlay Studio clona-a e espelha-a automaticamente para P2!"
        },
        {
          "idx": 1,
          "title": "Referências Base 1080p e Guias de HUD (7 Jogos)",
          "body": "Clica aqui antes de abrir o Photoshop ou o Canva para transferir a captura de ecrã exata de gameplay a 1920×1080 (Pré-visualização) OU o Guia Transparente de Zona Segura de HUD (com círculos dos indicadores de round) para qualquer um dos 7 jogos compatíveis.",
          "tip": ""
        },
        {
          "idx": 2,
          "title": "Passo 1 · Arte Gráfica (Asas, Peças Extra e Placas Inferiores)",
          "body": "Carrega o PNG da tua Asa P1 (espelha-se automaticamente para P2 com Cor 3D / Preenchimento Alfa / Tonalidade independentes), adiciona peças extra coloríveis (+ Peça Lateral / Central) ou carrega placas inferiores personalizadas para Barra de Evento e Comentadores.",
          "tip": ""
        },
        {
          "idx": 3,
          "title": "Passo 2 · Elementos em Direto e Scanner Auto-Fit",
          "body": "Clica em ✨ Auto-Fit de Textos na Minha Arte para alinhar automaticamente Bandeiras, Nomes, Pontuações e Round dentro dos teus PNGs, ativa apenas os dados de que o teu overlay precisa e arrasta caixas com espelhamento em direto P1 ⇄ P2.",
          "tip": ""
        },
        {
          "idx": 4,
          "title": "Passo 3 · Fontes, Recorte de Bandeira e Perfurador",
          "body": "Clica em qualquer camada para afinar Fontes e Cores, recorta Bandeiras ao píxel exato na silhueta da tua Asa (🎭 Recortar na Arte da Asa), perfura orifícios 100% transparentes para os indicadores de round (🕳️ Perfurador) e escolhe a tua Animação de Entrada no OBS.",
          "tip": ""
        },
        {
          "idx": 5,
          "title": "Barra de Ferramentas do Canvas: Fundos de Contraste, Guias e Testes em Direto",
          "body": "Muda o Fundo entre os 7 jogos, Grelha Transparente, ⬛ Preto Sólido ou ⬜ Branco Sólido para inspecionar o contraste sem alterar o teu Jogo de Destino. Testa 🔍 Recorte de HUD Superior, 📐 Guias de HUD, ✏️ Nome Longo, 🔥 Testar MP, 🏷️ Testar Evento e 🎙️ Testar Comentadores!",
          "tip": ""
        },
        {
          "idx": 6,
          "title": "Modo Pro, Paridade em Direto com Scorebars, Guardar em Personalizados e .zip",
          "body": "Muda para o 🛠️ Modo Pro a qualquer momento para vídeo WebM, Z-Index e CSS. Depois de guardada, a tua Scorebar Personalizada funciona 1:1 como um preset nativo em Scorebars (arrasto de grupo inteiro, cores independentes por peça e 💾 Guardar em Personalizados para fixar alterações em direto permanentemente) — ou 📤 Exportar .zip para partilhar!",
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
    const byId = new Map(PT_MODULES.map(m => [m.id, m]));
    for (const mod of mods) {
      const ptMod = byId.get(mod.id);
      if (!ptMod) continue;
      applyLocalizedField(mod.shortTitle, ptMod.shortTitle, 'pt');
      applyLocalizedField(mod.badge, ptMod.badge, 'pt');
      applyLocalizedField(mod.title, ptMod.title, 'pt');
      applyLocalizedField(mod.summary, ptMod.summary, 'pt');
      if (Array.isArray(mod.topics) && Array.isArray(ptMod.topics)) {
        const topicById = new Map(ptMod.topics.map(t => [t.id, t]));
        for (const topic of mod.topics) {
          const ptTopic = topicById.get(topic.id);
          if (!ptTopic) continue;
          applyLocalizedField(topic, ptTopic, 'pt');
        }
      }
    }
  }

  window.FGC_TUTORIAL_LOCALES = window.FGC_TUTORIAL_LOCALES || {};
  window.FGC_TUTORIAL_LOCALES.pt = { ui: PT_ENGINE_UI };

  window.FGC_TOUR_LOCALES = window.FGC_TOUR_LOCALES || {};
  window.FGC_TOUR_LOCALES.pt = PT_TOURS;

  injectIntoModules();
})();
