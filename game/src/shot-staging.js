// The Last Light — shot-staging.js
// One job: the ?shot= scenes behind the screenshots. Each one plays the real
// rules forward from a fresh night to a fixed state — never a fake frame — so
// the screenshots are what a short game really looks like, and the same seed
// always gives the same frame. After staging, main.js paints twice and sets
// window.__shotReady for the screenshot pipeline.

import { OIL_PRIME_COST, OIL_WIND_COST, OIL_SPARE_TIN } from './game-config.js';
import {
  applyRepair, topUpFromDrum, takeSpareTin, createOilEconomy,
} from './oil-economy.js';
import { createDiscoveryLog, addLogLine, logLineForRepair, logLineForTin } from './discovery-log.js';
import { captainLineAfter, OPENING_LINES } from './captain-dialogue.js';

/**
 * Stage one named scene on a fresh game object. `game` carries economy, log,
 * dialogue, keeper and screen; this function sets them to the scene's state.
 * The four scenes are the four screenshots, in name order:
 *   cover  — primed and wound, oil 20/100, ship 9 lengths, log full, the
 *            radio glowing as the next action (the richest mid-game frame).
 *   start  — the opening: oil 45/100, ship 12, Mara's first line.
 *   signal — the win: flare climbing, "THE ALDER IS SAFE" overlay, stats.
 *   tin    — the exploration beat: primed, spare tin found, oil 40/100.
 */
export function stageShot(name, game) {
  const economy = createOilEconomy();
  const log = createDiscoveryLog();
  game.economy = economy;
  game.log = log;
  game.time = 3.0; // fixed: rain mid-fall, no lightning flash in the frame
  game.screen = 'play';
  game.dialogue = { speaker: 'MARA', text: OPENING_LINES[0].text };
  game.keeper.x = 640;
  game.keeper.targetX = 640;

  if (name === 'start') {
    return;
  }

  if (name === 'tin') {
    applyRepair(economy, 'prime');
    addLogLine(log, logLineForRepair('prime', OIL_PRIME_COST));
    const tin = takeSpareTin(economy);
    addLogLine(log, logLineForTin(tin.filled));
    economy.shipLengths = 10;
    game.dialogue = { speaker: 'MARA', text: 'A spare tin in the drawer. Someone was thinking ahead.' };
    game.keeper.x = 250;
    game.keeper.targetX = 250;
    return;
  }

  if (name === 'cover' || name === 'signal') {
    applyRepair(economy, 'prime');
    addLogLine(log, logLineForRepair('prime', OIL_PRIME_COST));
    const tin = takeSpareTin(economy);
    addLogLine(log, logLineForTin(tin.filled));
    applyRepair(economy, 'wind');
    addLogLine(log, logLineForRepair('wind', OIL_WIND_COST));
    economy.shipLengths = 9;
    game.dialogue = captainLineAfter('wind', 2);
    game.keeper.x = 785;
    game.keeper.targetX = 785;
    game.cursor.hovered = game.hotspots.find((spot) => spot.id === 'radio') || null;
    game.cursor.x = 1120;
    game.cursor.y = 380;
    if (name === 'cover') return;
    // signal: the flare climbs and the ship turns away.
    applyRepair(economy, 'signal');
    addLogLine(log, logLineForRepair('signal', 10));
    economy.shipLengths = 8;
    economy.elapsed = 132; // a real playthrough takes about two minutes
    game.dialogue = captainLineAfter('signal', 3);
    game.screen = 'won';
    game.keeper.x = 1010;
    game.keeper.targetX = 1010;
    return;
  }

  // Unknown shot name: fall back to the opening.
}
