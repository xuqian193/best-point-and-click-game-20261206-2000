// Controls: click and keyboard routing, pure over game state (+ audio for
// the rain bed). Kept out of main.js so the routing can be tested in node
// without a DOM: every branch here is a real play action — a click on a
// choice, Enter on a hovered hotspot, R on the win screen — not a stub.
//
// handleClick returns { sfx, announce }: the sound to play and the status
// line to announce, or nulls when the click did nothing.
// handleKey returns { game, sfx }: the game, which is a fresh instance
// after an R restart on the win screen, and any sound to play.
import { GAME } from './config.js';
import { createGame, startGame, clickHotspot, sceneOf } from './sim.js';
import { chooseDialogue } from './puzzles.js';
import { ITEMS } from './inventory.js';
import { startRain, stopRain } from './audio.js';

export function handleClick(game, x, y, audio) {
  if (game.screen === 'title') {
    startGame(game);
    startRain(audio);
    return { sfx: 'click', announce: null };
  }
  if (game.screen === 'win') return { sfx: null, announce: null }; // R restarts (see keys)
  if (game.screen === 'help') {
    game.screen = 'play';
    return { sfx: 'click', announce: null };
  }
  // Dialogue choice?
  if (game.choices.length > 0) {
    for (let i = 0; i < game.choices.length; i++) {
      const r = game.choices[i]._rect;
      if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        chooseDialogue(game, game.choices[i].id);
        return { sfx: 'click', announce: null };
      }
    }
    // Esc or a click outside the menu closes it; the click itself is spent.
    game.choices = [];
    return { sfx: null, announce: null };
  }
  // Inventory slot? Hit rects match the drawn slots exactly (same pitch
  // formula as render.js and main.js).
  if (y >= GAME.inventoryTop && y <= GAME.inventoryBottom) {
    const n = game.inventory.length;
    const pitch = n > 0 ? Math.min(150, Math.floor((1272 - 120) / n)) : 150;
    let sx = 120;
    for (let i = 0; i < game.inventory.length; i++) {
      if (x >= sx && x <= sx + pitch - 10) {
        const id = game.inventory[i];
        game.selectedItem = game.selectedItem === id ? null : id;
        return { sfx: 'click', announce: `${ITEMS[id].name} ${game.selectedItem ? 'selected' : 'put away'}.` };
      }
      sx += pitch;
    }
    return { sfx: null, announce: null };
  }
  // Hotspot?
  for (const h of sceneOf(game).hotspots) {
    if (Math.hypot(x - h.x, y - h.y) <= h.r + 14) {
      const result = clickHotspot(game, h);
      return { sfx: result === 'denied' ? 'denied' : result || 'click', announce: null };
    }
  }
  // Otherwise: walk to the clicked floor point.
  if (y < GAME.sceneBottom) {
    game.pendingUse = null;
    game.player.targetX = Math.max(60, Math.min(GAME.width - 60, x));
    game.player.walking = true;
    return { sfx: 'walk', announce: null };
  }
  return { sfx: null, announce: null };
}

export function handleKey(game, key, audio, input) {
  if (key === 'm' || key === 'M') {
    game.muted = !game.muted;
    audio.muted = game.muted;
    if (game.muted) stopRain(audio);
    else if (game.screen === 'play') startRain(audio);
    return { game, sfx: null };
  }
  // R restarts only on the win screen: a stray R mid-game used to throw
  // the whole run away, and the help text never promised otherwise.
  if (key === 'r' || key === 'R') {
    if (game.screen === 'win') {
      const seedKept = game.seed;
      const mutedKept = game.muted;
      const next = createGame(seedKept);
      next.muted = mutedKept;
      audio.muted = mutedKept;
      startGame(next);
      if (!next.muted) startRain(audio);
      return { game: next, sfx: null };
    }
    return { game, sfx: null };
  }
  if (key === 'h' || key === 'H') {
    if (game.screen === 'play') game.screen = 'help';
    else if (game.screen === 'help') game.screen = 'play';
    return { game, sfx: null };
  }
  if (key === 'Escape') {
    if (game.choices.length > 0) {
      game.choices = [];
      return { game, sfx: null };
    }
    if (game.screen === 'help') game.screen = 'play';
    return { game, sfx: null };
  }
  // Dialogue choices: 1/2/3 answer at once, arrows move, Enter confirms.
  if (game.choices.length > 0) {
    const n = game.choices.length;
    if (key >= '1' && key <= '9') {
      const idx = Number(key) - 1;
      if (idx < n) chooseDialogue(game, game.choices[idx].id);
      return { game, sfx: null };
    }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      const cur = game.hoverChoice == null ? -1 : game.hoverChoice;
      game.hoverChoice = key === 'ArrowDown'
        ? (cur + 1) % n
        : (cur - 1 + n) % n;
      return { game, sfx: null };
    }
    if (key === 'Enter' || key === ' ') {
      const idx = game.hoverChoice == null ? 0 : Math.min(game.hoverChoice, n - 1);
      chooseDialogue(game, game.choices[idx].id);
      return { game, sfx: null };
    }
    return { game, sfx: null };
  }
  if (key === 'Enter' || key === ' ') {
    if (game.screen === 'title') {
      startGame(game);
      startRain(audio);
    } else if (game.screen === 'help') {
      game.screen = 'play';
    } else if (game.screen === 'play' && game.hover) {
      // Enter/Space uses the hovered (or Tab-highlighted) hotspot.
      const hotspot = sceneOf(game).hotspots.find((h) => h.id === game.hover);
      if (hotspot) {
        const result = clickHotspot(game, hotspot);
        return { game, sfx: result === 'denied' ? 'denied' : result || 'click' };
      }
    }
    return { game, sfx: null };
  }
  // Tab cycles hotspots (and keeps the pointer on the highlighted one, so
  // the in-game cursor and the highlight never disagree). While a dialogue
  // menu is open it cycles the choices instead.
  if (key === 'Tab') {
    if (game.screen !== 'play') return { game, sfx: null };
    if (game.choices.length > 0) {
      const n = game.choices.length;
      const cur = game.hoverChoice == null ? -1 : game.hoverChoice;
      game.hoverChoice = (cur + 1) % n;
      return { game, sfx: null };
    }
    const hotspots = sceneOf(game).hotspots;
    const idx = hotspots.findIndex((h) => h.id === game.hover);
    const next = hotspots[(idx + 1) % hotspots.length];
    game.hover = next.id;
    if (input) {
      input.mouseX = next.x;
      input.mouseY = next.y;
    }
    return { game, sfx: null };
  }
  return { game, sfx: null };
}
