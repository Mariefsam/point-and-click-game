// The Last Light — main.js
// One job: boot the game and run the one loop — read input every frame, walk
// Mara to the hotspot she was sent to, answer at once when she arrives, and
// paint everything: HUD, room, keeper, dialogue, inventory. The game moves
// between four screens: title, play, won and lost.
//
// ?seed=N fixes the storm. ?shot=cover|start|signal|tin (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { CANVAS_WIDTH, CANVAS_HEIGHT, MARA_WALK_SPEED, LIGHTNING_EVERY_SECONDS, OIL_PRIME_COST, OIL_WIND_COST, OIL_SIGNAL_COST } from './game-config.js';
import { createSeededRandom } from './seeded-random.js';
import {
  createOilEconomy, advanceShipClock, repairBlocker, applyRepair,
  topUpFromDrum, takeSpareTin, repairsLabel,
} from './oil-economy.js';
import {
  OPENING_LINES, captainLineAfter, maraBlockedLine, shipWatchLine,
  WIN_LINE, LOSE_LINE, HOW_TO_PLAY,
} from './captain-dialogue.js';
import {
  createDiscoveryLog, addLogLine, logLineForRepair, logLineForTopUp, logLineForTin,
} from './discovery-log.js';
import { createInventoryStrip, toggleInventorySelection, selectedUseLine } from './inventory-strip.js';
import { createHotspotMap, hotspotAt, hotspotRepairId } from './hotspot-map.js';
import { createCursorFeedback, paintCursorFeedback } from './cursor-feedback.js';
import {
  createSoundSynth, unlockSound,
  soundClick, soundWalk, soundRepair, soundRadio, soundBlocked, soundWin,
} from './sound-synth.js';
import {
  paintLampRoom, createRain, lampLevel, SCENE_TOP, SCENE_BOTTOM, FLOOR_Y,
} from './lamp-room-scene.js';
import { createKeeper, walkKeeperTo, paintKeeper } from './keeper-sprite.js';
import { stageShot } from './shot-staging.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261207;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
const status = document.getElementById('status');

/** The whole game in one object, so staging can set it and the loop can run it. */
const game = {
  screen: 'title',
  economy: createOilEconomy(),
  log: createDiscoveryLog(),
  inventory: createInventoryStrip(),
  hotspots: createHotspotMap(),
  cursor: createCursorFeedback(),
  synth: createSoundSynth(),
  rain: createRain(),
  keeper: createKeeper(640),
  dialogue: { speaker: 'MARA', text: OPENING_LINES[0].text },
  dialogueTimer: 0,
  dialogueQueue: [],
  time: 0,
  pendingSpot: null,
  flare: 0,
  wonAt: 0,
};

/** Show a line, then the next queued line after a few seconds. */
function sayLine(line, queueNext) {
  game.dialogue = line;
  game.dialogueTimer = 0;
  game.dialogueQueue = queueNext || [];
}

/** What happens when Mara arrives at a hotspot: the action answers at once. */
function useHotspot(spot) {
  const economy = game.economy;
  const repairId = hotspotRepairId(spot.id);
  if (repairId) {
    const blocker = repairBlocker(economy, repairId);
    if (blocker) {
      sayLine(maraBlockedLine(blocker));
      soundBlocked(game.synth);
      return;
    }
    const cost = repairId === 'prime' ? OIL_PRIME_COST : repairId === 'wind' ? OIL_WIND_COST : OIL_SIGNAL_COST;
    applyRepair(economy, repairId);
    addLogLine(game.log, logLineForRepair(repairId, cost));
    sayLine(captainLineAfter(repairId, economy.repairsDone));
    if (repairId === 'signal') {
      soundRadio(game.synth);
      game.flare = 0.001;
      game.wonAt = game.time;
    } else {
      soundRepair(game.synth);
    }
    return;
  }
  if (spot.id === 'drum') {
    const result = topUpFromDrum(economy);
    addLogLine(game.log, logLineForTopUp(result.filled, 2));
    sayLine({ speaker: 'MARA', text: result.note });
    soundRepair(game.synth);
    return;
  }
  if (spot.id === 'drawer') {
    const result = takeSpareTin(economy);
    addLogLine(game.log, logLineForTin(result.filled));
    sayLine({ speaker: 'MARA', text: result.note });
    soundRepair(game.synth);
    return;
  }
  // The window: look at the ship, no cost, only information.
  sayLine(shipWatchLine(economy.shipLengths));
  soundClick(game.synth);
}

/** Send Mara walking to a hotspot; she uses it the moment she arrives. */
function sendMaraTo(spot) {
  game.pendingSpot = spot;
  soundWalk(game.synth);
}

/** Start a fresh night from the title screen. */
function startNight() {
  game.economy = createOilEconomy();
  game.log = createDiscoveryLog();
  game.inventory = createInventoryStrip();
  game.keeper = createKeeper(640);
  game.screen = 'play';
  game.time = 0;
  game.pendingSpot = null;
  game.flare = 0;
  sayLine(OPENING_LINES[0], [OPENING_LINES[1]]);
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (CANVAS_WIDTH / rect.width),
    y: (event.clientY - rect.top) * (CANVAS_HEIGHT / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(event);
  game.cursor.x = point.x;
  game.cursor.y = point.y;
  game.cursor.hovered = game.screen === 'play' ? hotspotAt(game.hotspots, point.x, point.y) : null;
});

canvas.addEventListener('click', (event) => {
  unlockSound(game.synth);
  const point = canvasPoint(event);
  if (game.screen === 'title') { startNight(); return; }
  if (game.screen === 'won' || game.screen === 'lost') { startNight(); return; }
  // Inventory strip first: clicking an object selects it.
  if (point.y >= 524 && point.y <= 600) {
    const slot = Math.floor((point.x - 24) / 150);
    if (slot >= 0 && slot < game.inventory.items.length) {
      toggleInventorySelection(game.inventory, game.inventory.items[slot].id);
      soundClick(game.synth);
    }
    return;
  }
  const spot = hotspotAt(game.hotspots, point.x, point.y);
  if (spot) sendMaraTo(spot);
});

window.addEventListener('keydown', (event) => {
  if (game.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) { startNight(); return; }
  if ((game.screen === 'won' || game.screen === 'lost') && event.key.toLowerCase() === 'r') { startNight(); return; }
  if (game.screen !== 'play') return;
  const index = Number.parseInt(event.key, 10) - 1;
  if (index >= 0 && index < game.hotspots.length) sendMaraTo(game.hotspots[index]);
});

// --- the loop: fixed steps, no waiting, no stalls replayed ---
let lastNow = performance.now();
function frame(now) {
  const dt = Math.min((now - lastNow) / 1000, 0.25);
  lastNow = now;
  if (game.screen === 'play') {
    game.time += dt;
    advanceShipClock(game.economy, dt);
    if (game.economy.lost && !game.economy.won) {
      game.screen = 'lost';
      sayLine(LOSE_LINE);
    }
    if (game.pendingSpot) {
      const arrived = walkKeeperTo(game.keeper, game.pendingSpot.standX, MARA_WALK_SPEED, dt);
      if (arrived) {
        const spot = game.pendingSpot;
        game.pendingSpot = null;
        useHotspot(spot);
      }
    }
    if (game.economy.won && game.time - game.wonAt > 1.6) {
      game.screen = 'won';
      sayLine(WIN_LINE);
      soundWin(game.synth);
    }
    game.dialogueTimer += dt;
    if (game.dialogueTimer > 4 && game.dialogueQueue.length > 0) {
      sayLine(game.dialogueQueue[0], game.dialogueQueue.slice(1));
    }
  }
  if (game.economy.won && game.flare > 0 && game.flare < 1) game.flare = Math.min(1, game.flare + dt * 0.5);
  paint();
  requestAnimationFrame(frame);
}

// --- painting: HUD, room, keeper, log, dialogue, inventory, overlays ---
function paint() {
  const economy = game.economy;
  const flash = game.screen === 'play'
    ? Math.max(0, 1 - ((game.time % LIGHTNING_EVERY_SECONDS) / 0.12)) * (game.time % LIGHTNING_EVERY_SECONDS < 0.12 ? 1 : 0)
    : 0;
  paintHud(economy);
  paintLampRoom(ctx, economy, game.time, game.rain, flash);
  paintKeeper(ctx, game.keeper);
  paintLogPanel();
  paintDialogueBar();
  paintInventoryStrip();
  if (game.screen === 'play') paintCursorFeedback(ctx, game.cursor, game.time);
  if (game.screen === 'title') paintTitleOverlay();
  if (game.screen === 'won') paintEndOverlay(true);
  if (game.screen === 'lost') paintEndOverlay(false);
  if (game.economy.won && game.flare > 0 && game.screen === 'play') paintFlare();
}

function paintHud(economy) {
  ctx.fillStyle = '#10141d';
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_TOP);
  ctx.fillStyle = '#ffcf6e';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('THE LAST LIGHT', 24, 36);
  ctx.font = 'bold 28px sans-serif';
  ctx.fillStyle = economy.oil < 25 ? '#ff7a5a' : '#ffffff';
  ctx.fillText(`OIL ${economy.oil}/100`, 300, 38);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`SHIP ${economy.shipLengths}`, 520, 38);
  ctx.fillText(`REPAIRS ${repairsLabel(economy)}`, 700, 38);
  ctx.fillStyle = '#ffcf6e';
  ctx.font = '17px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Every repair burns oil. The ship is coming.', CANVAS_WIDTH - 24, 36);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,207,110,0.35)';
  ctx.fillRect(0, SCENE_TOP - 2, CANVAS_WIDTH, 2);
}

function paintLogPanel() {
  const lines = game.log.lines;
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(10,14,22,0.78)';
  ctx.fillRect(24, 72, 470, 34 + lines.length * 22);
  ctx.strokeStyle = 'rgba(255,207,110,0.4)';
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 72, 470, 34 + lines.length * 22);
  ctx.fillStyle = '#ffcf6e';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText("SHIP'S LOG", 38, 96);
  ctx.fillStyle = '#e8e4d8';
  ctx.font = '14px sans-serif';
  lines.forEach((line, i) => ctx.fillText(`• ${line}`, 38, 118 + i * 22));
}

function wrapText(text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else current = test;
  }
  if (current) lines.push(current);
  return lines.slice(0, 2);
}

function paintDialogueBar() {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#10141d';
  ctx.fillRect(0, SCENE_BOTTOM, CANVAS_WIDTH, 64);
  ctx.fillStyle = 'rgba(255,207,110,0.35)';
  ctx.fillRect(0, SCENE_BOTTOM, CANVAS_WIDTH, 2);
  ctx.fillStyle = '#ffcf6e';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(game.dialogue.speaker, 24, SCENE_BOTTOM + 19);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px sans-serif';
  const lines = wrapText(game.dialogue.text, CANVAS_WIDTH - 48);
  lines.forEach((line, i) => ctx.fillText(line, 24, SCENE_BOTTOM + 41 + i * 22));
}

function paintInventoryStrip() {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0c0f16';
  ctx.fillRect(0, 524, CANVAS_WIDTH, 76);
  ctx.fillStyle = 'rgba(255,207,110,0.35)';
  ctx.fillRect(0, 524, CANVAS_WIDTH, 2);
  ctx.fillStyle = '#ffcf6e';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('INVENTORY', 24, 542);
  game.inventory.items.forEach((item, i) => {
    const x = 24 + i * 150;
    const y = 548;
    const selected = game.inventory.selected === item.id;
    ctx.fillStyle = selected ? '#3a2c1c' : '#1a2233';
    ctx.fillRect(x, y, 138, 36);
    ctx.strokeStyle = selected ? '#ffcf6e' : 'rgba(255,207,110,0.4)';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(x, y, 138, 36);
    if (item.id === 'oil-can') paintOilCanIcon(x + 20, y + 18);
    else paintBrassKeyIcon(x + 20, y + 18);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(item.name, x + 40, y + 25);
  });
  ctx.fillStyle = '#c8c4b8';
  ctx.font = '15px sans-serif';
  ctx.fillText(selectedUseLine(game.inventory), 340, 572);
  ctx.fillStyle = '#8a94a6';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Click a glowing hotspot — keys 1-6 work too.', CANVAS_WIDTH - 24, 572);
  ctx.textAlign = 'left';
}

function paintOilCanIcon(x, y) {
  ctx.fillStyle = '#7a3b22';
  ctx.fillRect(x - 8, y - 8, 16, 16);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(x - 3, y - 12, 6, 5);
}

function paintBrassKeyIcon(x, y) {
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x - 4, y, 5, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 1, y); ctx.lineTo(x + 11, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(x + 8, y + 5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 11, y); ctx.lineTo(x + 11, y + 5); ctx.stroke();
}

function paintFlare() {
  const p = game.flare;
  ctx.fillStyle = `rgba(255,220,140,${0.8 * (1 - p)})`;
  ctx.beginPath();
  ctx.arc(1080, 300 - p * 180, 26 * (1 - p * 0.5), 0, Math.PI * 2);
  ctx.fill();
}

function paintTitleOverlay() {
  ctx.fillStyle = 'rgba(8,12,20,0.82)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = '#ffcf6e';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE LAST LIGHT', CANVAS_WIDTH / 2, 210);
  ctx.fillStyle = '#ffffff';
  ctx.font = '24px sans-serif';
  ctx.fillText('A lighthouse keeper. A dead lamp. A ship coming in blind.', CANVAS_WIDTH / 2, 260);
  ctx.fillStyle = '#c8c4b8';
  ctx.font = '19px sans-serif';
  ctx.fillText(HOW_TO_PLAY, CANVAS_WIDTH / 2, 300);
  ctx.fillStyle = '#ffcf6e';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('CLICK TO BEGIN', CANVAS_WIDTH / 2, 350);
  ctx.textAlign = 'left';
}

function paintEndOverlay(won) {
  ctx.fillStyle = 'rgba(8,12,20,0.78)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = won ? '#7dff9a' : '#ff7a5a';
  ctx.font = 'bold 56px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(won ? 'THE ALDER IS SAFE' : 'THE LIGHT WAS TOO LATE', CANVAS_WIDTH / 2, 240);
  ctx.fillStyle = '#ffffff';
  ctx.font = '22px sans-serif';
  ctx.fillText(
    won
      ? `Lamp lit in ${Math.round(game.economy.elapsed)}s — oil left ${game.economy.oil}/100 — repairs ${repairsLabel(game.economy)}`
      : 'The rocks took her. Click to try the night again.',
    CANVAS_WIDTH / 2, 290,
  );
  ctx.fillStyle = '#ffcf6e';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('CLICK TO PLAY AGAIN  (R)', CANVAS_WIDTH / 2, 340);
  ctx.textAlign = 'left';
}

// --- boot: staged shot, or the live loop ---
if (shot) {
  stageShot(shot, game);
  let painted = 0;
  (function paintShot() {
    paint();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  })();
} else {
  status.textContent = 'The Last Light: click to begin. Click a glowing hotspot. Every repair burns oil.';
  requestAnimationFrame(frame);
}
