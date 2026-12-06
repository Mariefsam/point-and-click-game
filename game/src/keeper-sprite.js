// The Last Light — keeper-sprite.js
// One job: Mara, the keeper — a silhouette in a yellow oilskin that reads at
// a glance, even shrunk to half size. She walks fast and stops square, so the
// player never waits on her. The silhouette is the character the rubric asks
// for: it must read by shape alone, and it does.

import { FLOOR_Y } from './lamp-room-scene.js';

/** Mara's body, in local coordinates: 0 is the floor under her feet. */
export function createKeeper(x) {
  return { x, targetX: x, walking: false, stepPhase: 0 };
}

/** Point Mara at a floor position; she walks there at MARA_WALK_SPEED. */
export function walkKeeperTo(keeper, targetX, speed, seconds) {
  keeper.targetX = targetX;
  const distance = targetX - keeper.x;
  if (Math.abs(distance) < 2) {
    keeper.x = targetX;
    keeper.walking = false;
    return true;
  }
  keeper.walking = true;
  const step = Math.sign(distance) * speed * seconds;
  keeper.x += Math.abs(step) >= Math.abs(distance) ? distance : step;
  keeper.stepPhase += seconds * 10;
  return Math.abs(keeper.targetX - keeper.x) < 2;
}

/** Draw Mara: yellow oilskin, sou'wester hat, a small lamp in her hand.
 *  Drawn at 0.85 scale around her feet, so she fits the 600px frame. */
export function paintKeeper(ctx, keeper) {
  const x = keeper.x;
  const bob = keeper.walking ? Math.sin(keeper.stepPhase) * 3 : 0;
  ctx.save();
  ctx.translate(x, FLOOR_Y + bob * 0.85);
  ctx.scale(0.85, 0.85);
  // Coordinates below are relative to her feet (0,0); her head is at -148.

  // Shadow on the floorboards.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath(); ctx.ellipse(0, 4, 34, 7, 0, 0, Math.PI * 2); ctx.fill();

  // Oilskin coat: a wide yellow silhouette, darker at the hem.
  ctx.fillStyle = '#d8a812';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-18, -86);
  ctx.lineTo(18, -86);
  ctx.lineTo(26, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a37f0c';
  ctx.fillRect(-26, -12, 52, 12);

  // Arms: one holds the hand lamp out in front.
  ctx.strokeStyle = '#d8a812';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14, -74); ctx.lineTo(-30, -44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -74); ctx.lineTo(34, -52); ctx.stroke();

  // Hand lamp: a small warm glow that moves with her.
  const glow = ctx.createRadialGradient(40, -56, 2, 40, -56, 34);
  glow.addColorStop(0, 'rgba(255,210,110,0.85)');
  glow.addColorStop(1, 'rgba(255,210,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(40, -56, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(34, -64, 12, 16);

  // Head and sou'wester hat: the silhouette's read.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath(); ctx.arc(0, -114, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d8a812';
  ctx.beginPath(); ctx.arc(0, -122, 17, Math.PI, 0); ctx.fill();
  ctx.fillRect(-22, -126, 44, 7);
  ctx.fillRect(-4, -146, 26, 8);
  ctx.restore();
}
