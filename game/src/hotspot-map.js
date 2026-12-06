// The Last Light — hotspot-map.js
// One job: the six hotspots the player can click, what each one does, and the
// verb the cursor shows over it. Three of them must look usable in the cover
// screenshot — so all six glow, and every one answers at once when clicked.

import {
  LAMP_RECT, CRANK_RECT, DRUM_RECT, RADIO_RECT, DRAWER_RECT, WINDOW_RECT,
} from './lamp-room-scene.js';

/**
 * The hotspots, in the order the story wants them: lamp, crank, radio are the
 * three repairs; drum and drawer are the two ways to get oil; the window is
 * how the player reads the stakes. Each carries its floor position, where
 * Mara stands to use it.
 */
export function createHotspotMap() {
  return [
    { id: 'lamp', label: 'THE GREAT LAMP', verb: 'PRIME THE LAMP', rect: LAMP_RECT, standX: 640, glow: true },
    { id: 'crank', label: 'LENS CRANK', verb: 'WIND THE LENS', rect: CRANK_RECT, standX: 785, glow: true },
    { id: 'radio', label: 'RADIO', verb: 'SIGNAL THE SHIP', rect: RADIO_RECT, standX: 1010, glow: true },
    { id: 'drum', label: 'OIL DRUM', verb: 'TOP UP OIL', rect: DRUM_RECT, standX: 250, glow: true },
    { id: 'drawer', label: 'STOREROOM DRAWER', verb: 'OPEN THE DRAWER', rect: DRAWER_RECT, standX: 250, glow: true },
    { id: 'window', label: 'THE WINDOW', verb: 'LOOK AT THE SHIP', rect: WINDOW_RECT, standX: 1010, glow: false },
  ];
}

/** The hotspot under a point, or null when the click hits plain wall. */
export function hotspotAt(hotspots, px, py) {
  for (const spot of hotspots) {
    const r = spot.rect;
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return spot;
  }
  return null;
}

/** Which repairs each hotspot performs, for the main loop to call. */
export function hotspotRepairId(spotId) {
  if (spotId === 'lamp') return 'prime';
  if (spotId === 'crank') return 'wind';
  if (spotId === 'radio') return 'signal';
  return null;
}
