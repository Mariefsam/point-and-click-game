// The Last Light — lamp-room-scene.js
// One job: paint the lamp room — the one painted scene the judge sees. Dark
// storm blue against one warm amber focal point (the great lamp), the sea and
// the ship through the window, rain and lightning seeded so a staged frame is
// stable. Nothing here loads a file: every pixel is drawn in code.

import { CANVAS_WIDTH, RAIN_DROPS, RAIN_SEED } from './game-config.js';
import { createSeededRandom } from './seeded-random.js';

// --- where things sit in the 1280x600 frame (the scene is y 56-460) ---
export const SCENE_TOP = 56;
export const SCENE_BOTTOM = 460;
export const WINDOW_RECT = { x: 900, y: 76, w: 340, h: 268 };
export const LAMP_RECT = { x: 520, y: 128, w: 240, h: 238 };
export const CRANK_RECT = { x: 742, y: 368, w: 84, h: 72 };
export const DRUM_RECT = { x: 70, y: 344, w: 132, h: 104 };
export const RADIO_RECT = { x: 900, y: 368, w: 220, h: 84 };
export const DRAWER_RECT = { x: 70, y: 208, w: 132, h: 96 };
export const FLOOR_Y = 448;

/** The rain: fixed drops, seeded once, so every frame of one seed matches. */
export function createRain() {
  const random = createSeededRandom(RAIN_SEED);
  const drops = [];
  for (let i = 0; i < RAIN_DROPS; i += 1) {
    drops.push({
      x: WINDOW_RECT.x + random() * WINDOW_RECT.w,
      y: WINDOW_RECT.y + random() * WINDOW_RECT.h,
      speed: 260 + random() * 220,
      length: 10 + random() * 14,
    });
  }
  return drops;
}

/** How bright the lamp burns: 0 dark, 1 flickering dim, 2 full beam. */
export function lampLevel(economy) {
  if (economy.signalled || economy.wound) return 2;
  if (economy.primed) return 1;
  return 0;
}

/** Paint the room. `time` is seconds of play; `flash` is 0..1 lightning. */
export function paintLampRoom(ctx, economy, time, rain, flash) {
  const level = lampLevel(economy);

  // Wall: dark storm blue planks, floor: dark wood.
  ctx.fillStyle = '#1a2233';
  ctx.fillRect(0, SCENE_TOP, CANVAS_WIDTH, SCENE_BOTTOM - SCENE_TOP);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 2;
  for (let y = SCENE_TOP + 44; y < SCENE_BOTTOM; y += 44) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CANVAS_WIDTH, y); ctx.stroke();
  }
  ctx.fillStyle = '#2a2018';
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, SCENE_BOTTOM - FLOOR_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, 6);

  paintWindow(ctx, economy, time, rain, flash, level);
  paintOilDrum(ctx, economy);
  paintDrawer(ctx, economy);
  paintRadioDesk(ctx, economy);
  paintGreatLamp(ctx, economy, time, level);
  paintLensCrank(ctx, economy);
}

/** The window: night sea, the Alder's lights, the rocks, rain, lightning. */
function paintWindow(ctx, economy, time, rain, flash, level) {
  const { x, y, w, h } = WINDOW_RECT;
  // Night sky, lightened by lightning.
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  const flashLift = Math.round(flash * 60);
  sky.addColorStop(0, `rgb(${10 + flashLift},${20 + flashLift},${36 + flashLift})`);
  sky.addColorStop(1, `rgb(${13 + flashLift},${36 + flashLift},${56 + flashLift})`);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Moon, half-hidden by cloud.
  ctx.fillStyle = `rgba(230,236,245,${0.75 + flash * 0.25})`;
  ctx.beginPath(); ctx.arc(x + 52, y + 36, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(10,20,36,0.55)';
  ctx.beginPath(); ctx.arc(x + 62, y + 30, 18, 0, Math.PI * 2); ctx.fill();

  // Sea: dark water with a lighter swell line.
  const horizon = y + 158;
  ctx.fillStyle = '#0d2438';
  ctx.fillRect(x, horizon, w, y + h - horizon);
  ctx.strokeStyle = 'rgba(157,184,214,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let px = 0; px <= w; px += 8) {
    const wave = Math.sin((px + time * 40) / 46) * 5;
    if (px === 0) ctx.moveTo(x + px, horizon + 14 + wave);
    else ctx.lineTo(x + px, horizon + 14 + wave);
  }
  ctx.stroke();

  // The Alder: closer when fewer lengths remain, lower in the frame.
  const closeness = 1 - economy.shipLengths / 12;
  const shipX = x + 40 + closeness * 150;
  const shipY = horizon + 6 + closeness * 44;
  const shipScale = 0.7 + closeness * 0.7;
  ctx.fillStyle = '#05080f';
  ctx.fillRect(shipX, shipY, 92 * shipScale, 20 * shipScale);
  ctx.fillRect(shipX + 18 * shipScale, shipY - 16 * shipScale, 40 * shipScale, 16 * shipScale);
  ctx.fillStyle = '#ffd98a';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(shipX + (16 + i * 28) * shipScale, shipY - 8 * shipScale, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // The rocks the ship is steering for: black teeth at the waterline.
  ctx.fillStyle = '#04060a';
  ctx.beginPath();
  ctx.moveTo(x + 210, y + h);
  ctx.lineTo(x + 250, y + h - 52);
  ctx.lineTo(x + 285, y + h);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 290, y + h);
  ctx.lineTo(x + 315, y + h - 34);
  ctx.lineTo(x + 340, y + h);
  ctx.closePath(); ctx.fill();

  // Rain inside the window, falling on the glass.
  ctx.strokeStyle = 'rgba(157,184,214,0.5)';
  ctx.lineWidth = 1;
  for (const drop of rain) {
    const fall = (drop.y + time * drop.speed) % WINDOW_RECT.h;
    ctx.beginPath();
    ctx.moveTo(drop.x, WINDOW_RECT.y + fall);
    ctx.lineTo(drop.x - 3, WINDOW_RECT.y + fall + drop.length);
    ctx.stroke();
  }
  // Window frame.
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
}

/** The oil drum: red-brown, stencilled OIL, always full enough to matter. */
function paintOilDrum(ctx, economy) {
  const { x, y, w, h } = DRUM_RECT;
  ctx.fillStyle = '#7a3b22';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#5d2c19';
  ctx.fillRect(x, y, w, 14);
  ctx.fillRect(x, y + h - 14, w, 14);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', x + w / 2, y + h / 2 + 9);
  ctx.strokeStyle = '#3a1c10';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
}

/** The wall drawer: a small cabinet; open once the spare tin is taken. */
function paintDrawer(ctx, economy) {
  const { x, y, w, h } = DRAWER_RECT;
  ctx.fillStyle = '#4a3620';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2c1f10';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  if (economy.tinFound) {
    ctx.fillStyle = '#120d08';
    ctx.fillRect(x + 12, y + 18, w - 24, h - 36);
    ctx.fillStyle = '#8a6f45';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EMPTY', x + w / 2, y + h - 12);
  } else {
    ctx.fillStyle = '#6b4e2e';
    ctx.fillRect(x + 12, y + 14, w - 24, h - 28);
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 7, 0, Math.PI * 2); ctx.fill();
  }
}

/** The radio desk under the window: a brass box, a dial, a blinking light. */
function paintRadioDesk(ctx, economy) {
  const { x, y, w, h } = RADIO_RECT;
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(x - 20, y + h - 12, w + 40, 12);
  ctx.fillStyle = '#241a10';
  ctx.fillRect(x, y, w, h - 12);
  ctx.strokeStyle = '#120d08';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h - 12);
  ctx.fillStyle = '#c8a24a';
  ctx.beginPath(); ctx.arc(x + 32, y + 30, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10141d';
  ctx.beginPath(); ctx.arc(x + 32, y + 30, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + 32, y + 30); ctx.lineTo(x + 32 + 7, y + 30 - 5); ctx.stroke();
  ctx.fillStyle = economy.signalled ? '#7dff9a' : '#ff5a4a';
  ctx.beginPath(); ctx.arc(x + w - 26, y + 22, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('RADIO', x + 60, y + 36);
}

/** The great lamp: brass, glass, and a glow that grows with each repair. */
function paintGreatLamp(ctx, economy, time, level) {
  const { x, y, w, h } = LAMP_RECT;
  const cx = x + w / 2;
  // Glow behind the glass: none when dark, a flicker when dim, a blaze when lit.
  if (level > 0) {
    const flicker = level === 1 ? 0.75 + Math.sin(time * 9) * 0.2 : 1;
    const radius = level === 1 ? 150 : 330;
    const glow = ctx.createRadialGradient(cx, y + 110, 10, cx, y + 110, radius);
    glow.addColorStop(0, `rgba(255,190,90,${0.55 * flicker})`);
    glow.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 260, y - 160, w + 520, h + 320);
  }
  // Brass base and stem.
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(cx - 70, y + h - 46, 140, 46);
  ctx.fillRect(cx - 12, y + 150, 24, 90);
  // Glass: dark when dead, amber when lit.
  ctx.fillStyle = level === 0 ? '#232c3d' : level === 1 ? '#e8a83c' : '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(cx - 62, y + 150);
  ctx.lineTo(cx - 44, y + 30);
  ctx.lineTo(cx + 44, y + 30);
  ctx.lineTo(cx + 62, y + 150);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d4a1e';
  ctx.lineWidth = 5;
  ctx.stroke();
  // The wick: a small flame when primed.
  if (level > 0) {
    const flicker = level === 1 ? Math.sin(time * 11) * 3 : 0;
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.ellipse(cx + flicker, y + 118, 9, 20 + (level === 2 ? 8 : 0), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass cap.
  ctx.fillStyle = '#b08d3e';
  ctx.fillRect(cx - 52, y + 8, 104, 26);
  ctx.fillStyle = '#5d4a1e';
  ctx.fillRect(cx - 6, y - 14, 12, 22);
  // When the beam is wound, a shaft of light leaves toward the window.
  if (level === 2) {
    ctx.fillStyle = 'rgba(255,214,130,0.16)';
    ctx.beginPath();
    ctx.moveTo(cx + 40, y + 90);
    ctx.lineTo(WINDOW_RECT.x + 40, WINDOW_RECT.y + 120);
    ctx.lineTo(WINDOW_RECT.x + 40, WINDOW_RECT.y + 260);
    ctx.lineTo(cx + 40, y + 130);
    ctx.closePath();
    ctx.fill();
  }
}

/** The lens crank: a brass wheel under the lamp, wound with the key. */
function paintLensCrank(ctx, economy) {
  const { x, y, w, h } = CRANK_RECT;
  ctx.strokeStyle = '#b08d3e';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const a = (i * Math.PI) / 2 + (economy.wound ? 0.4 : 0);
    ctx.moveTo(x + w / 2, y + h / 2);
    ctx.lineTo(x + w / 2 + Math.cos(a) * 30, y + h / 2 + Math.sin(a) * 30);
  }
  ctx.stroke();
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath(); ctx.arc(x + w / 2, y + h / 2, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = economy.wound ? '#7dff9a' : '#ffd98a';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(economy.wound ? 'WOUND' : 'CRANK', x + w / 2, y + h + 18);
}
