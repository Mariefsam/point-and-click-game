// The Last Light — game-config.js
// One job: every number the game balances on, in one place, so a price can be
// retuned without hunting through the rules. Oil is the only resource; the ship
// is the only clock; three repairs are the whole mission.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 600;

// --- the oil economy: every repair burns oil, and oil is the decision ---
export const OIL_START = 45;
export const OIL_MAX = 100;
export const OIL_PRIME_COST = 30; // priming the great lamp
export const OIL_WIND_COST = 20; // winding the lens with the brass key
export const OIL_SIGNAL_COST = 10; // firing the signal flare
export const OIL_DRUM_REFILL = 40; // topping up at the drum
export const OIL_SPARE_TIN = 25; // the spare tin hidden in the drawer

// --- the ship: the clock that never stops ---
export const SHIP_START_LENGTHS = 12; // how far out the Alder begins
export const SHIP_SECONDS_PER_LENGTH = 25; // one length closer every 25 s
export const SHIP_DRUM_PENALTY_LENGTHS = 2; // topping up costs 2 lengths

// --- walking: fast on purpose, so no one ever waits for Mara ---
export const MARA_WALK_SPEED = 620; // pixels per second
export const MARA_HOME_X = 640; // where Mara stands when the game opens

// --- the storm: rain and lightning are seeded, so a staged frame is stable ---
export const RAIN_SEED = 20261207;
export const RAIN_DROPS = 140;
export const LIGHTNING_EVERY_SECONDS = 7;

// --- the three repairs, in the order the story forces ---
export const REPAIR_PRIME = 'prime';
export const REPAIR_WIND = 'wind';
export const REPAIR_SIGNAL = 'signal';
export const REPAIR_COUNT = 3;
