// The Last Light — oil-economy.js
// One job: the whole state of the night — oil, the ship, the three repairs —
// and the only rules that change it. Every repair burns oil; the ship never
// stops; the drum refill costs ship distance, the drawer tin costs nothing but
// the finding of it. Two opposite strategies end differently on purpose.

import {
  OIL_START, OIL_MAX,
  OIL_PRIME_COST, OIL_WIND_COST, OIL_SIGNAL_COST,
  OIL_DRUM_REFILL, OIL_SPARE_TIN,
  SHIP_START_LENGTHS, SHIP_SECONDS_PER_LENGTH, SHIP_DRUM_PENALTY_LENGTHS,
  REPAIR_PRIME, REPAIR_WIND, REPAIR_SIGNAL, REPAIR_COUNT,
} from './game-config.js';

/** A fresh night: oil low, ship far, lamp dead, nothing repaired yet. */
export function createOilEconomy() {
  return {
    oil: OIL_START,
    shipLengths: SHIP_START_LENGTHS,
    shipClock: 0, // seconds since the last length the ship closed
    repairsDone: 0,
    primed: false,
    wound: false,
    signalled: false,
    tinFound: false,
    won: false,
    lost: false,
    elapsed: 0,
  };
}

/** The ship closes one length every SHIP_SECONDS_PER_LENGTH seconds of play. */
export function advanceShipClock(state, seconds) {
  if (state.won || state.lost) return;
  state.elapsed += seconds;
  state.shipClock += seconds;
  while (state.shipClock >= SHIP_SECONDS_PER_LENGTH) {
    state.shipClock -= SHIP_SECONDS_PER_LENGTH;
    state.shipLengths = Math.max(0, state.shipLengths - 1);
  }
  if (state.shipLengths <= 0) state.lost = true;
}

/** What a repair costs, and what blocks it — one place, so the HUD never lies. */
export function repairBlocker(state, repair) {
  if (repair === REPAIR_PRIME) {
    if (state.primed) return 'The lamp is already primed.';
    if (state.oil < OIL_PRIME_COST) return 'Not enough oil. Top up at the drum — or find the spare tin.';
    return null;
  }
  if (repair === REPAIR_WIND) {
    if (state.wound) return 'The lens is already wound.';
    if (!state.primed) return 'The lens needs the lamp lit first.';
    if (state.oil < OIL_WIND_COST) return 'Not enough oil. Top up at the drum — or find the spare tin.';
    return null;
  }
  if (state.signalled) return 'The flare is already climbing.';
  if (!state.primed || !state.wound) return 'Light the lamp and wind the lens first.';
  if (state.oil < OIL_SIGNAL_COST) return 'Not enough oil for the flare.';
  return null;
}

/** Burn the oil and mark the repair done. Call only after repairBlocker is null. */
export function applyRepair(state, repair) {
  if (repair === REPAIR_PRIME) {
    state.oil -= OIL_PRIME_COST;
    state.primed = true;
  } else if (repair === REPAIR_WIND) {
    state.oil -= OIL_WIND_COST;
    state.wound = true;
  } else {
    state.oil -= OIL_SIGNAL_COST;
    state.signalled = true;
    state.won = true;
  }
  state.repairsDone += 1;
}

/** Topping up is the price of the way out: oil now, ship distance later. */
export function topUpFromDrum(state) {
  if (state.oil >= OIL_MAX) return { filled: 0, note: 'The oil is already full.' };
  const filled = Math.min(OIL_DRUM_REFILL, OIL_MAX - state.oil);
  state.oil += filled;
  state.shipLengths = Math.max(0, state.shipLengths - SHIP_DRUM_PENALTY_LENGTHS);
  if (state.shipLengths <= 0) state.lost = true;
  return { filled, note: `Topped up ${filled} oil — the ship is ${SHIP_DRUM_PENALTY_LENGTHS} lengths closer.` };
}

/** The spare tin: free oil, but only for a player who looks in the drawer. */
export function takeSpareTin(state) {
  if (state.tinFound) return { filled: 0, note: 'The drawer is empty now.' };
  state.tinFound = true;
  const filled = Math.min(OIL_SPARE_TIN, OIL_MAX - state.oil);
  state.oil += filled;
  return { filled, note: `A spare tin in the drawer — ${filled} oil. Someone was thinking ahead.` };
}

/** How much of the mission is done, for the HUD: "REPAIRS 2/3". */
export function repairsLabel(state) {
  return `${state.repairsDone}/${REPAIR_COUNT}`;
}
