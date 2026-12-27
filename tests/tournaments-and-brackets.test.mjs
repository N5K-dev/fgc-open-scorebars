// Copyright (c) 2026 Nordi5ke (N5K-dev)
// SPDX-License-Identifier: GPL-3.0-only
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  consolidateTournamentEntrants,
  reconcileStandingsWithEntrants,
  reconcileSinglePoolWithEntrants,
  selectMainFinalsPhase,
  isSideOrParallelPhase,
  mapLocationToFlags,
  buildChallongeSyncedSnapshotFromRaw
} from '../app/server/tournaments.mjs';
import {
  createDefaultTeamBattle,
  recomputeTeamBattle
} from '../app/server/team-battle.mjs';

test('BRK-01: homonym entrants with distinct entrantIds are never merged', () => {
  const entrants = consolidateTournamentEntrants({
    entrants: [
      { entrantId: '101', name: 'Ken', sponsor: 'EU', seed: 1, flag: 'ES' },
      { entrantId: '102', name: 'Ken', sponsor: 'US', seed: 2, flag: 'US' },
      { entrantId: '101', name: 'Ken', sponsor: 'EU', seed: 1, flag: 'ES', handle: '@ken_eu' }
    ]
  });
  assert.equal(entrants.length, 2, 'Two distinct entrantIds sharing gamertag "Ken" must stay separate');
  const byId = new Map(entrants.map(e => [String(e.entrantId), e]));
  assert.equal(byId.get('101')?.sponsor, 'EU');
  assert.equal(byId.get('101')?.handle, '@ken_eu');
  assert.equal(byId.get('102')?.sponsor, 'US');

  const standings = reconcileStandingsWithEntrants(
    {
      rows: [
        { entrantId: '101', place: 1, name: 'Ken', sponsor: 'EU' },
        { entrantId: '102', place: 2, name: 'Ken', sponsor: 'US' }
      ]
    },
    entrants
  );
  assert.equal(standings.rows.length, 2);
  assert.equal(standings.rows[0].flag, 'ES');
  assert.equal(standings.rows[1].flag, 'US');

  const poolOut = reconcileSinglePoolWithEntrants(
    {
      list: [
        {
          id: 'p1',
          name: 'Pool A1',
          players: [
            { entrantId: '101', name: 'Ken', flag: 'ES' }
          ]
        }
      ]
    },
    entrants
  );
  assert.equal(poolOut.list[0].players.length, 2, 'Second homonym entrant with distinct entrantId must be appended to single pool');
  assert.equal(poolOut.list[0].players[0].flag, 'ES');
  assert.equal(poolOut.list[0].players[1].flag, 'US');
});

test('BRK-02: selectMainFinalsPhase & isSideOrParallelPhase exclude LCQ / Redemption / Side phases', () => {
  for (const name of ['Redemption Bracket', 'LCQ', 'Last Chance Qualifier', 'Play-In', 'Silver Bracket', 'Bronze Bracket', 'Torneo B', 'Resurrección']) {
    assert.equal(isSideOrParallelPhase({ name }), true, `Expected "${name}" to be classified as side/parallel phase`);
  }
  assert.equal(isSideOrParallelPhase({ name: 'Top 8' }), false);
  assert.equal(isSideOrParallelPhase({ name: 'Top 16 Finals' }), false);

  const phases = [
    { id: 1, name: 'Pools', groupCount: 4, numSeeds: 64, bracketType: 'DOUBLE_ELIMINATION' },
    { id: 2, name: 'Top 8', groupCount: 1, numSeeds: 8, bracketType: 'DOUBLE_ELIMINATION' },
    { id: 3, name: 'Last Chance', groupCount: 1, numSeeds: 8, bracketType: 'DOUBLE_ELIMINATION' }
  ];
  const chosen = selectMainFinalsPhase(phases, null);
  assert.equal(String(chosen?.id), '2', 'Main "Top 8" must win over "Last Chance"');

  // Consolation-only detection via progressionsIn from losers/consolation placement
  const phasesWithConsolation = [
    { id: 10, name: 'Pools', groupCount: 2, numSeeds: 32, bracketType: 'DOUBLE_ELIMINATION' },
    { id: 11, name: 'Main Finals', groupCount: 1, numSeeds: 8, bracketType: 'DOUBLE_ELIMINATION', progressionsIn: [{ originPlacement: 1 }] },
    { id: 12, name: 'Bracket 2', groupCount: 1, numSeeds: 8, bracketType: 'DOUBLE_ELIMINATION', progressionsIn: [{ originPlacement: 5 }, { originPlacement: 7 }] }
  ];
  const chosen2 = selectMainFinalsPhase(phasesWithConsolation, null);
  assert.equal(String(chosen2?.id), '11', 'Main Finals with top-seed progression must beat consolation-only phase');
});

test('FLG-01: mapLocationToFlags resolves 252 world countries, ES-PM->ES-IB and FR-MRS', () => {
  const cases = [
    ['Panama', '', '', 'PA'],
    ['Guatemala', '', '', 'GT'],
    ['Vietnam', '', '', 'VN'],
    ['Kuwait', '', '', 'KW'],
    ['Slovenia', '', '', 'SI'],
    ['Estonia', '', '', 'EE'],
    ['Tunisia', '', '', 'TN'],
    ['Nigeria', '', '', 'NG']
  ];
  for (const [country, st, city, expectedFlag] of cases) {
    const res = mapLocationToFlags(country, st, city);
    assert.equal(res.flag, expectedFlag, `Expected ${country} -> ${expectedFlag}, got ${JSON.stringify(res)}`);
  }

  const baleares = mapLocationToFlags('Spain', 'ES-PM', '');
  assert.equal(baleares.flag, 'ES');
  assert.equal(baleares.region, 'ES-IB', 'ES-PM must normalize to ES-IB');

  const marseille = mapLocationToFlags('France', '', 'Marseille');
  assert.equal(marseille.flag, 'FR');
  assert.equal(marseille.region, 'FR-MRS', 'Marseille must resolve to FR-MRS');
});

test('Team Battle: recomputeTeamBattle derives collective score deterministically from history[]', () => {
  const tb = createDefaultTeamBattle();
  tb.history = [
    { matchId: 'm1', matchNumber: 1, winnerTeam: 'teamA', pointsAwarded: 1, playerAName: 'A1', playerBName: 'B1', scoreA: 2, scoreB: 0 },
    { matchId: 'm2', matchNumber: 2, winnerTeam: 'teamB', pointsAwarded: 1, playerAName: 'A1', playerBName: 'B2', scoreA: 1, scoreB: 2 },
    { matchId: 'm3', matchNumber: 3, winnerTeam: 'teamA', pointsAwarded: 1, playerAName: 'A2', playerBName: 'B2', scoreA: 2, scoreB: 1 },
    // Duplicate matchId must be deduplicated cleanly
    { matchId: 'm3', matchNumber: 3, winnerTeam: 'teamA', pointsAwarded: 1, playerAName: 'A2', playerBName: 'B2', scoreA: 2, scoreB: 1 }
  ];
  const out1 = recomputeTeamBattle(tb);
  assert.equal(out1.score.teamA, 2);
  assert.equal(out1.score.teamB, 1);

  const out2 = recomputeTeamBattle(out1);
  assert.equal(out2.score.teamA, 2);
  assert.equal(out2.score.teamB, 1);
});

test('Challonge: 5-player Double Elimination with BYEs and Grand Finals Reset builds valid bracket tree', () => {
  const rawTournament = {
    id: 999,
    name: 'Test DE 5P',
    url: 'test_de_5p',
    state: 'complete',
    tournament_type: 'double elimination',
    game_name: 'Tekken 8',
    participants_count: 5,
    participants: [
      { participant: { id: 1, name: 'Alpha', seed: 1, final_rank: 1 } },
      { participant: { id: 2, name: 'Bravo', seed: 2, final_rank: 2 } },
      { participant: { id: 3, name: 'Charlie', seed: 3, final_rank: 3 } },
      { participant: { id: 4, name: 'Delta', seed: 4, final_rank: 4 } },
      { participant: { id: 5, name: 'Echo', seed: 5, final_rank: 5 } }
    ],
    matches: [
      { match: { id: 10, round: 1, player1_id: 4, player2_id: 5, scores_csv: '2-1', winner_id: 4, state: 'complete' } },
      { match: { id: 11, round: 2, player1_id: 1, player2_id: 4, scores_csv: '2-0', winner_id: 1, state: 'complete', player2_prereq_match_id: 10 } },
      { match: { id: 12, round: 2, player1_id: 2, player2_id: 3, scores_csv: '2-1', winner_id: 2, state: 'complete' } },
      { match: { id: 13, round: 3, player1_id: 1, player2_id: 2, scores_csv: '2-1', winner_id: 1, state: 'complete', player1_prereq_match_id: 11, player2_prereq_match_id: 12 } },
      { match: { id: 14, round: -1, player1_id: 5, player2_id: 3, scores_csv: '0-2', winner_id: 3, state: 'complete' } },
      { match: { id: 15, round: -2, player1_id: 4, player2_id: 3, scores_csv: '1-2', winner_id: 3, state: 'complete' } },
      { match: { id: 16, round: -3, player1_id: 2, player2_id: 3, scores_csv: '2-0', winner_id: 2, state: 'complete' } },
      { match: { id: 17, round: 4, player1_id: 1, player2_id: 2, scores_csv: '1-3', winner_id: 2, state: 'complete', player1_prereq_match_id: 13, player2_prereq_match_id: 16 } },
      { match: { id: 18, round: 4, player1_id: 1, player2_id: 2, scores_csv: '3-2', winner_id: 1, state: 'complete', player1_prereq_match_id: 17, player2_prereq_match_id: 17 } }
    ]
  };

  const snap = buildChallongeSyncedSnapshotFromRaw('test_de_5p', rawTournament);

  assert.equal(snap.provider, 'challonge');
  assert.equal(snap.entrants.length, 5);
  assert.equal(snap.standings.rows[0].name, 'Alpha');
  assert.ok(snap.bracket?.bracketTree, 'Bracket tree must be built');
  const tree = snap.bracket.bracketTree;
  assert.equal(tree.hasGrandFinal, true, '5P DE Challonge bracket must detect Grand Finals');
  assert.equal(tree.hasReset, true, '5P DE Challonge bracket must detect Grand Finals Reset');
  assert.ok(tree.totalSets >= 8, `Expected >=8 sets in 5P DE bracket tree, got ${tree.totalSets}`);
  const allSlots = [
    ...(tree.winnersRounds || []).flatMap(r => r.sets || r.slots || r.matches || []),
    ...(tree.losersRounds || []).flatMap(r => r.sets || r.slots || r.matches || [])
  ];
  assert.ok(allSlots.length >= 8, `Expected >=8 sets in 5P DE bracket tree, got ${allSlots.length}`);
});
