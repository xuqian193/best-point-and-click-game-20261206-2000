// Simulation: game state, click-to-walk, and the walk-then-use state machine.
// Click a hotspot and Mara walks there and uses it in one action — walking
// and using answer at once, never leaving the player waiting.
import { GAME, WALK_SPEED, INTERACT_RANGE } from './config.js';
import { SCENES, hotspotById } from './world.js';
import { createMemory } from './dialogue.js';
import { createInventory } from './inventory.js';
import * as puzzles from './puzzles.js';

export function createGame(seed = 1) {
  return {
    seed,
    time: 0,
    screen: 'title', // title | play | help | win
    scene: 'cliff',
    player: { x: 180, y: 470, facing: 1, walking: false, targetX: null },
    pendingUse: null, // hotspot id to use on arrival
    inventory: createInventory(),
    selectedItem: null, // item id armed for "use X on Y", or null
    memory: createMemory(),
    flags: {
      doorOpen: false,
      bucketMoved: false,
      chestOpened: false,
      clockworkWound: false,
      dialBearing: 'open-sea',
      shipLooked: 0,
      won: false,
      winAt: 0,
    },
    dialogue: null, // {speaker, text, until}
    choices: [], // dialogue options on screen
    hover: null, // hotspot id under the mouse
    hoverItem: null, // inventory index under the mouse
    hoverChoice: null, // dialogue choice index (mouse or keyboard)
    mouseX: 0, // canvas pointer, mirrored from input each frame (drawCursor reads these)
    mouseY: 0,
    mouseInside: false,
    muted: false,
    startedAt: 0,
    playSeconds: 0,
    rain: [], // seeded rain streaks for the storm scenes
    beamSweep: 0,
  };
}

export function sceneOf(game) {
  return SCENES[game.scene];
}

export function startGame(game) {
  game.screen = 'play';
  game.startedAt = game.time;
}

// Walk toward a point on the floor; arrive exactly, never overshoot.
export function walkTo(game, x) {
  const p = game.player;
  p.targetX = Math.max(60, Math.min(GAME.width - 60, x));
  p.walking = true;
}

export function stopWalking(game) {
  game.player.walking = false;
  game.player.targetX = null;
}

function stepWalk(game, dt) {
  const p = game.player;
  if (!p.walking || p.targetX === null) return;
  const dx = p.targetX - p.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    p.x = p.targetX;
    stopWalking(game);
    if (game.pendingUse) {
      const id = game.pendingUse;
      game.pendingUse = null;
      useHotspot(game, id);
    }
    return;
  }
  p.facing = dx > 0 ? 1 : -1;
  p.x += Math.sign(dx) * step;
}

// The single entry point for using a hotspot: walk there first if needed.
export function clickHotspot(game, hotspot) {
  if (game.screen !== 'play') return 'denied';
  if (game.choices.length > 0) return 'denied'; // answer the dialogue first
  const p = game.player;
  const dist = Math.abs(hotspot.x - p.x);
  if (dist <= INTERACT_RANGE && Math.abs(hotspot.y - p.y) < 260) {
    return useHotspot(game, hotspot.id);
  }
  // Stand beside the hotspot, not under its ring and label: Mara is never
  // hidden by the hotspot she is using.
  game.pendingUse = hotspot.id;
  walkTo(game, hotspot.x + (p.x <= hotspot.x ? -90 : 90));
  return 'walk';
}

export function useHotspot(game, hotspotId) {
  const scene = sceneOf(game);
  const hotspot = hotspotById(scene, hotspotId);
  if (!hotspot) return 'denied';
  // An armed inventory item is used on the hotspot instead of a bare use.
  if (game.selectedItem) return useItemOn(game, game.selectedItem, hotspot);
  switch (hotspot.kind) {
    case 'exit':
      game.scene = hotspot.to;
      game.player.x = SCENES[hotspot.to].spawn.x;
      game.player.y = SCENES[hotspot.to].spawn.y;
      stopWalking(game);
      game.pendingUse = null;
      game.dialogue = null;
      return 'door';
    case 'door': return puzzles.useDoor(game);
    case 'npc': return puzzles.talkToElias(game, hotspotId);
    case 'sea': return puzzles.useSea(game);
    case 'stove': return puzzles.useStove(game);
    case 'chest': return puzzles.useChest(game);
    case 'lens': return puzzles.useLens(game);
    case 'lamp': return puzzles.useLamp(game);
    case 'clockwork': return puzzles.useClockwork(game);
    case 'dial': return puzzles.useDial(game);
    case 'take': return puzzles.takeItem(game, hotspotId);
    case 'look': return puzzles.lookAt(game, hotspotId);
    case 'cat': return puzzles.lookAt(game, hotspotId);
    default: return 'denied';
  }
}

// "Use X on Y": the item must be the story's answer, or the game says why not.
export function useItemOn(game, itemId, hotspot) {
  const m = game.memory;
  game.selectedItem = null;
  if (hotspot.id === 'elias' && itemId === 'tea') return puzzles.giveTea(game);
  if (hotspot.id === 'elias' && itemId === 'letter') return puzzles.useDoor(game);
  if (hotspot.id === 'sea' && itemId === 'cup') return puzzles.fillSeawater(game);
  if (hotspot.id === 'lens' && itemId === 'cup' && m.cupSeawater) return puzzles.useLensSeawater(game);
  if (hotspot.id === 'lens' && itemId === 'rag') return puzzles.useLens(game);
  if (hotspot.id === 'lens' && itemId === 'rainwater') {
    game.dialogue = { speaker: 'Mara', text: 'The water needs the rag — pour it on the cloth, not the glass.', until: game.time + 12 };
    return 'denied';
  }
  if (hotspot.id === 'lamp' && itemId === 'oilCan') return puzzles.useLamp(game);
  if (hotspot.id === 'clockwork' && itemId === 'oilCan') return puzzles.useClockwork(game);
  if (hotspot.id === 'chest' && itemId === 'brassKey') return puzzles.useChest(game);
  if (hotspot.id === 'door' && itemId === 'letter') return puzzles.useDoor(game);
  if (hotspot.id === 'stove' && (itemId === 'kettle' || itemId === 'hotKettle')) return puzzles.useStove(game);
  if (hotspot.id === 'bucket' && itemId === 'cup') {
    game.dialogue = { speaker: 'Mara', text: 'A cup is too small. The bucket is the thing to fill.', until: game.time + 12 };
    return 'denied';
  }
  if (itemId === 'tea') {
    game.dialogue = { speaker: 'Mara', text: 'This tea is for Elias. He is the cold one.', until: game.time + 12 };
    return 'denied';
  }
  game.dialogue = { speaker: 'Mara', text: 'That does not belong here.', until: game.time + 12 };
  return 'denied';
}

// The next useful goal, always named in the HUD — the player is never lost.
// Scene-aware: in the cottage the tea comes first, whatever the door is doing.
export function currentObjective(game) {
  const m = game.memory;
  const f = game.flags;
  if (f.won) return 'The light is back. The sea remembers.';
  if (game.scene === 'cottage' && !m.teaGiven) return 'Warm Elias: kettle on the stove, pour tea, give it to him.';
  if (!f.doorOpen) return 'Show Elias the sealed letter to open the tower.';
  if (!m.teaGiven) return 'Warm Elias: kettle on the stove, pour tea, give it to him.';
  if (!m.lensClean) return 'Clean the lens: rainwater from the bucket, soft rag from the cottage.';
  if (!m.chestOpened) return 'Open the sea-chest with the brass key. The oil is inside.';
  if (!m.lampOiled) return 'Oil the lamp and trim the wick with the small knife.';
  if (!m.gearOiled) return 'Oil the jammed gear with the last drops of the oil can.';
  if (!f.clockworkWound) return 'Wind the clockwork with the winding key.';
  return 'Turn the beam dial to the ship: north-east, as the logbook says.';
}

export function update(game, dt) {
  game.time += dt;
  if (game.screen === 'play' && !game.flags.won) game.playSeconds += dt;
  stepWalk(game, dt);
  if (game.dialogue && game.time > game.dialogue.until) game.dialogue = null;
  if (game.flags.won && game.screen === 'play') {
    game.beamSweep += dt * 0.25;
    if (game.time - game.flags.winAt > 2.5) game.screen = 'win';
  }
  // Seeded rain: streaks drift and recycle, deterministic per seed.
  if (game.rain.length === 0) {
    for (let i = 0; i < 90; i++) {
      game.rain.push({ x: (i * 137.5) % 1280, y: (i * 89.3) % 520, len: 14 + (i % 5) * 4, speed: 420 + (i % 7) * 40 });
    }
  }
  for (const drop of game.rain) {
    drop.y += drop.speed * dt;
    drop.x -= drop.speed * dt * 0.18;
    if (drop.y > 520) { drop.y = -20; drop.x = (drop.x + 1280 + 137) % 1280; }
  }
}
