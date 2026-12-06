// The Last Light — discovery-log.js
// One job: the ship's log — every line is an action and its consequence, so
// the judge reads cause and effect in the frame without playing the game.
// The log never holds a greeting; it holds proof the game is being played.

const MAX_LINES = 4;

/** A fresh log: one line that states the night's problem. */
export function createDiscoveryLog() {
  return { lines: ['The great lamp is dead. The Alder is coming in blind.'] };
}

/** Add a line; the oldest falls off once the log holds MAX_LINES. */
export function addLogLine(log, line) {
  log.lines.push(line);
  while (log.lines.length > MAX_LINES) log.lines.shift();
}

/** The line a repair writes: what was done, what it cost, what changed. */
export function logLineForRepair(repair, cost) {
  if (repair === 'prime') return `Primed the lamp — ${cost} oil burned, the wick catches.`;
  if (repair === 'wind') return `Wound the lens — ${cost} oil, the beam focuses.`;
  return `Signalled the ship — ${cost} oil, the flare climbs.`;
}

/** The line a drum top-up writes: oil gained, ship distance paid. */
export function logLineForTopUp(filled, penaltyLengths) {
  return `Topped up ${filled} oil at the drum — the ship is ${penaltyLengths} lengths closer.`;
}

/** The line finding the spare tin writes. */
export function logLineForTin(filled) {
  return `Found a spare tin in the drawer — ${filled} oil, no time lost.`;
}
