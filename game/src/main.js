// Main: the game loop, hover tracking and screens.
// Click routing order: dialogue choices → inventory strip → hotspots →
// walk. Every click answers at once (a sound and a visible change).
// Click/key routing itself lives in controls.js so it can be tested in
// node; this file only owns the canvas, the loop, and hover.
import { GAME } from './config.js';
import { mulberry32 } from './random.js';
import { createInput, attachInput, takeClicks, takeKeys } from './input.js';
import { createAudio, SFX, stopRain } from './audio.js';
import { createGame, update, sceneOf } from './sim.js';
import { render } from './render.js';
import { stageShot, checkFrame } from './shots.js';
import { handleClick, handleKey } from './controls.js';
import { cssCursor } from './cursor.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '1');

let game;
let rng;
if (shotName) {
  game = stageShot(shotName, seed);
  rng = mulberry32(seed);
  // Staged frames are frozen: no walking, no rain motion beyond the seed.
  render(ctx, game, rng);
  const problems = checkFrame(game);
  if (problems.length > 0) console.warn('shot frame problems:', problems.join('; '));
  document.title = `shot:${shotName}`;
} else {
  game = createGame(seed);
  rng = mulberry32(seed);
}

const input = createInput();
attachInput(input, canvas);
const audio = createAudio();
// Exposed for the automated playtest (polls walking/pending state).
window.__game = game;

function announce(text) {
  status.textContent = text;
}

function playSfx(kind) {
  if (game.muted) return;
  const fn = SFX[kind];
  if (fn) fn(audio);
}

// Hover: which hotspot / inventory slot / dialogue choice is under the mouse.
// The keyboard highlight (game.hoverChoice) is only overwritten here when
// the mouse is actually over a choice, so arrow-key selection survives.
function updateHover() {
  game.hover = null;
  game.hoverItem = null;
  if (game.screen !== 'play') return;
  if (game.choices.length > 0) {
    for (let i = 0; i < game.choices.length; i++) {
      const r = game.choices[i]._rect;
      if (r && input.mouseX >= r.x && input.mouseX <= r.x + r.w && input.mouseY >= r.y && input.mouseY <= r.y + r.h) {
        game.hoverChoice = i;
        return;
      }
    }
  }
  // Inventory strip first (it sits below the scene). Hover rects match the
  // drawn slots exactly (same pitch formula as render.js and controls.js).
  if (input.mouseY >= GAME.inventoryTop && input.mouseY <= GAME.inventoryBottom) {
    const n = game.inventory.length;
    const pitch = n > 0 ? Math.min(150, Math.floor((1272 - 120) / n)) : 150;
    let x = 120;
    for (let i = 0; i < game.inventory.length; i++) {
      if (input.mouseX >= x && input.mouseX <= x + pitch - 10) {
        game.hoverItem = i;
        return;
      }
      x += pitch;
    }
  }
  // Hotspots, nearest within radius wins.
  let best = null;
  let bestD = Infinity;
  for (const h of sceneOf(game).hotspots) {
    const d = Math.hypot(input.mouseX - h.x, input.mouseY - h.y);
    if (d <= h.r + 14 && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  game.hover = best ? best.id : null;
  canvas.style.cursor = cssCursor(game);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  for (const key of takeKeys(input)) {
    const result = handleKey(game, key, audio, input);
    if (result.game !== game) {
      game = result.game;
      window.__game = game;
    }
    if (result.sfx) playSfx(result.sfx);
  }
  for (const click of takeClicks(input)) {
    const result = handleClick(game, click.x, click.y, audio);
    if (result.sfx) playSfx(result.sfx);
    if (result.announce) announce(result.announce);
  }
  // The in-game cursor reads game.mouseX/mouseY/mouseInside (drawCursor):
  // mirror the pointer here every frame, or it never renders.
  game.mouseX = input.mouseX;
  game.mouseY = input.mouseY;
  game.mouseInside = input.mouseInside;
  updateHover();
  update(game, dt);
  // The rain bed stops on the win: the storm is over at dawn.
  if (game.screen === 'win') stopRain(audio);
  render(ctx, game, rng);
  if (game.dialogue) announce(`${game.dialogue.speaker}: ${game.dialogue.text}`);
  requestAnimationFrame(frame);
}

if (!shotName) requestAnimationFrame(frame);
