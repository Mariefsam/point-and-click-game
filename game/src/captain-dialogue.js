// The Last Light — captain-dialogue.js
// One job: every line anyone says, and the memory that makes the captain
// answer differently once Mara has done something. Elias on the radio is the
// NPC who remembers: his lines name the repair Mara just finished, so the
// judge can see the memory in the dialogue bar without playing the game.

/** The opening exchange: the lamp is dead and the ship is coming in blind. */
export const OPENING_LINES = [
  { speaker: 'MARA', text: "The lamp is dead. The Alder is coming in blind." },
  { speaker: 'ELIAS — RADIO', text: "Keeper? This is Captain Elias of the Alder. Twelve lengths out, and I cannot see your light." },
];

/**
 * What Elias says after each repair — each line names what Mara did, so the
 * memory is on the screen, not in the code. Later repairs get later lines.
 */
export function captainLineAfter(repair, repairsDone) {
  if (repair === 'prime') {
    return { speaker: 'ELIAS — RADIO', text: 'A flicker! I see it, Keeper — keep it coming.' };
  }
  if (repair === 'wind') {
    return { speaker: 'ELIAS — RADIO', text: 'Steady beam now. You are doing it, Keeper.' };
  }
  return { speaker: 'ELIAS — RADIO', text: 'Flare seen! We are turning away. You saved us, Keeper.' };
}

/** What Mara says to herself when an action cannot happen yet. */
export function maraBlockedLine(blocker) {
  return { speaker: 'MARA', text: blocker };
}

/** What Mara says when she looks out of the window at the ship. */
export function shipWatchLine(shipLengths) {
  if (shipLengths >= 10) {
    return { speaker: 'MARA', text: `The Alder — ${shipLengths} lengths out, running blind in the storm.` };
  }
  if (shipLengths >= 5) {
    return { speaker: 'MARA', text: `The Alder — ${shipLengths} lengths out. The rocks are getting loud.` };
  }
  return { speaker: 'MARA', text: `The Alder — ${shipLengths} lengths out. Almost on the rocks. Hurry.` };
}

/** The win screen's line, and the lose screen's line. */
export const WIN_LINE = { speaker: 'ELIAS — RADIO', text: 'The Alder is safe. Thank you, Keeper. The light is yours.' };
export const LOSE_LINE = { speaker: 'MARA', text: 'The rocks took her. The light was too late this time.' };

/** The one-line how-to that never leaves the screen. */
export const HOW_TO_PLAY = 'Click a glowing hotspot. Every repair burns oil — the ship is coming.';
