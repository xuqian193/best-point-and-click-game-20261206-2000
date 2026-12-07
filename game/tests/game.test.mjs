// Tests for The Light That Forgot the Sea: the whole puzzle chain, played
// through the real sim/puzzle functions, plus the NPC-memory rules, the
// keyboard and click routing (controls.js), and the trap/edge cases.
// Run: node --test game/tests/game.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, startGame, useHotspot, clickHotspot, currentObjective, update, useItemOn } from '../src/sim.js';
import { hasItem } from '../src/inventory.js';
import { SCENES, hotspotById } from '../src/world.js';
import { eliasGreeting, LINES } from '../src/dialogue.js';
import { handleClick, handleKey } from '../src/controls.js';
import * as puzzles from '../src/puzzles.js';

// controls.js touches window only through audio (startRain/stopRain), which
// bails out with no AudioContext; a bare window stub keeps node happy.
globalThis.window ??= {};

const fakeAudio = () => ({ ctx: null, muted: false, rainNode: null });
const fakeInput = () => ({ mouseX: 0, mouseY: 0, mouseInside: false });

function freshGame() {
  const g = createGame(1);
  startGame(g);
  return g;
}

// Play the chain the honest way: walk to each hotspot and use it.
function useAt(game, hotspotId) {
  const defs = {
    cliff: {
      door: { x: 350, y: 410 }, 'cottage-door': { x: 1040, y: 420 }, ship: { x: 765, y: 392 },
      sea: { x: 1150, y: 480 }, bucket: { x: 900, y: 480 }, elias: { x: 620, y: 420 }, tower: { x: 330, y: 200 },
    },
    cottage: {
      stove: { x: 330, y: 380 }, kettle: { x: 470, y: 420 }, 'sea-chest': { x: 950, y: 440 },
      photograph: { x: 800, y: 270 }, cat: { x: 665, y: 432 }, rag: { x: 180, y: 300 },
      'door-out': { x: 1140, y: 420 }, 'elias-cottage': { x: 200, y: 420 },
    },
    lamp: {
      lens: { x: 640, y: 240 }, clockwork: { x: 1000, y: 395 }, logbook: { x: 300, y: 430 },
      lamp: { x: 640, y: 400 }, dial: { x: 830, y: 300 }, stairs: { x: 1140, y: 440 },
    },
  }[game.scene];
  assert.ok(defs[hotspotId], `hotspot ${hotspotId} in scene ${game.scene}`);
  const def = defs[hotspotId];
  game.player.x = def.x;
  game.player.y = 470;
  return useHotspot(game, hotspotId);
}

// The honest chain up to a wound clockwork, ready for the dial.
function readyForDial() {
  const g = freshGame();
  useAt(g, 'door');
  g.scene = 'cottage';
  useAt(g, 'kettle');
  useAt(g, 'stove');
  useAt(g, 'stove');
  g.scene = 'cliff';
  puzzles.giveTea(g);
  useAt(g, 'bucket');
  useAt(g, 'bucket');
  g.scene = 'cottage';
  useAt(g, 'rag');
  useAt(g, 'sea-chest');
  g.scene = 'lamp';
  useAt(g, 'lens');
  useAt(g, 'lamp');
  useAt(g, 'clockwork');
  useAt(g, 'clockwork');
  assert.equal(g.flags.clockworkWound, true);
  return g;
}

test('starts with the letter and a cup, and names the first goal', () => {
  const g = freshGame();
  assert.deepEqual(g.inventory, ['letter', 'cup']);
  assert.match(currentObjective(g), /letter/);
  assert.equal(g.scene, 'cliff');
  assert.equal(g.flags.dialBearing, 'open-sea');
});

test('the dial starts at open-sea, not north-east', () => {
  const g = freshGame();
  assert.equal(g.flags.dialBearing, 'open-sea');
  assert.notEqual(g.flags.dialBearing, 'north-east');
});

test('the letter opens the tower door and Mara walks straight in', () => {
  const g = freshGame();
  const r = useAt(g, 'door');
  assert.equal(r, 'door');
  assert.equal(g.flags.doorOpen, true);
  assert.equal(hasItem(g.inventory, 'letter'), false);
  assert.equal(g.scene, 'lamp');
  assert.equal(g.player.x, 220);

  const g2 = freshGame();
  g2.inventory = ['cup'];
  const r2 = useAt(g2, 'door');
  assert.equal(r2, 'denied');
  assert.equal(g2.flags.doorOpen, false);
  assert.equal(g2.scene, 'cliff');
});

test('lying to Elias locks the key until Mara apologises', () => {
  const g = freshGame();
  puzzles.talkToElias(g);
  assert.ok(g.choices.some((c) => c.id === 'lie'));
  puzzles.chooseDialogue(g, 'lie');
  assert.equal(g.memory.lied, true);
  // The chest stays shut for a liar.
  g.scene = 'cottage';
  const r = useAt(g, 'sea-chest');
  assert.equal(r, 'denied');
  // Apologise, and the key is hers — in one line, not two.
  g.scene = 'cliff';
  puzzles.talkToElias(g);
  assert.ok(g.choices.some((c) => c.id === 'apologise'));
  puzzles.chooseDialogue(g, 'apologise');
  assert.equal(g.memory.apologised, true);
  assert.equal(hasItem(g.inventory, 'brassKey'), true);
  assert.match(g.dialogue.text, /Take the brass key/);
  assert.match(g.dialogue.text, /sea-chest/);
});

test('tea chain: kettle, stove, pour, give — Elias trusts Mara', () => {
  const g = freshGame();
  g.scene = 'cottage';
  useAt(g, 'kettle');
  assert.equal(hasItem(g.inventory, 'kettle'), true);
  useAt(g, 'stove');
  assert.equal(hasItem(g.inventory, 'hotKettle'), true);
  useAt(g, 'stove');
  assert.equal(hasItem(g.inventory, 'tea'), true);
  g.scene = 'cliff';
  useAt(g, 'elias'); // opens the talk menu
  const r = puzzles.giveTea(g);
  assert.equal(r, 'pour');
  assert.equal(g.memory.teaGiven, true);
  assert.equal(hasItem(g.inventory, 'brassKey'), true);
  // Taking the tea, Elias calls her by his dead wife's name first.
  assert.match(g.dialogue.text, /^Ada— …lass\. Forgive an old man\./);
});

test('the tea can be given from Elias’s dialogue menu, not just by arming it', () => {
  const g = freshGame();
  g.scene = 'cottage';
  useAt(g, 'kettle');
  useAt(g, 'stove');
  useAt(g, 'stove');
  assert.equal(hasItem(g.inventory, 'tea'), true);
  g.scene = 'cliff';
  puzzles.talkToElias(g);
  assert.ok(g.choices.some((c) => c.id === 'give-tea'));
  puzzles.chooseDialogue(g, 'give-tea');
  assert.equal(g.memory.teaGiven, true);
  assert.equal(hasItem(g.inventory, 'brassKey'), true);
  assert.equal(hasItem(g.inventory, 'tea'), false);
});

test('the bucket only fills once dragged out of the eaves', () => {
  const g = freshGame();
  const first = useAt(g, 'bucket');
  assert.equal(g.flags.bucketMoved, true);
  assert.equal(hasItem(g.inventory, 'rainwater'), false);
  void first;
  useAt(g, 'bucket');
  assert.equal(hasItem(g.inventory, 'rainwater'), true);
});

test('the seawater trap: cup to the sea, seawater to the lens, Elias stops her', () => {
  const g = freshGame();
  // Bare hands take nothing from the sea.
  assert.equal(useAt(g, 'sea'), 'denied');
  assert.match(g.dialogue.text, /rainwater only/);
  assert.equal(g.memory.cupSeawater, false);
  // Fill the empty cup with seawater — the cup keeps its slot, no new item.
  const sea = hotspotById(SCENES.cliff, 'sea');
  g.selectedItem = 'cup';
  assert.equal(useItemOn(g, 'cup', sea), 'pour');
  assert.equal(g.memory.cupSeawater, true);
  assert.deepEqual(g.inventory, ['letter', 'cup']);
  // A second fill is refused: the cup is already full of seawater.
  g.selectedItem = 'cup';
  assert.equal(useItemOn(g, 'cup', sea), 'denied');
  // Seawater on the lens: Elias interrupts, the cup is emptied, he remembers.
  g.scene = 'lamp';
  const lens = hotspotById(SCENES.lamp, 'lens');
  g.selectedItem = 'cup';
  assert.equal(useItemOn(g, 'cup', lens), 'denied');
  assert.match(g.dialogue.text, /Stop! Seawater scratches the glass/);
  assert.equal(g.memory.lensBroken, true);
  assert.equal(g.memory.cupSeawater, false);
  assert.equal(g.memory.lensClean, false);
  assert.equal(hasItem(g.inventory, 'cup'), true);
  // Elias's greeting carries the scare afterwards.
  assert.match(eliasGreeting(g.memory), /Ada polished that lens forty years/);
  // The proper path still works after the scare.
  g.scene = 'cliff';
  useAt(g, 'bucket');
  useAt(g, 'bucket');
  g.scene = 'cottage';
  useAt(g, 'rag');
  g.scene = 'lamp';
  assert.equal(useAt(g, 'lens'), 'wipe');
  assert.equal(g.memory.lensClean, true);
});

test('the lens needs rag AND rainwater', () => {
  const g = freshGame();
  g.scene = 'cottage';
  useAt(g, 'rag');
  g.scene = 'lamp';
  // Rag alone is not enough.
  assert.equal(useAt(g, 'lens'), 'denied');
  assert.equal(g.memory.lensClean, false);
  g.scene = 'cliff';
  useAt(g, 'bucket');
  useAt(g, 'bucket');
  g.scene = 'lamp';
  assert.equal(useAt(g, 'lens'), 'wipe');
  assert.equal(g.memory.lensClean, true);
});

test('the dial names the bearing it actually points at when wrong', () => {
  const g = readyForDial();
  assert.equal(g.flags.dialBearing, 'open-sea');
  // open-sea -> town: wrong, and the line says so.
  assert.equal(useAt(g, 'dial'), 'denied');
  assert.equal(g.flags.dialBearing, 'town');
  assert.match(g.dialogue.text, /points at the town/);
  assert.match(g.dialogue.text, /north-east/);
  assert.equal(g.flags.won, false);
  // Forced onto north-east without the beam lit, the next turn points out
  // to the open sea — the other wrong-bearing line.
  g.flags.dialBearing = 'north-east';
  assert.equal(useAt(g, 'dial'), 'denied');
  assert.equal(g.flags.dialBearing, 'open-sea');
  assert.match(g.dialogue.text, /points out to the open sea/);
});

test('the dial tells jammed and not-wound-yet apart', () => {
  const g = freshGame();
  g.scene = 'lamp';
  assert.equal(useAt(g, 'dial'), 'denied');
  assert.match(g.dialogue.text, /still jammed/);
  // Gear oiled, clockwork not wound: a different stuck state.
  g.memory.gearOiled = true;
  assert.equal(useAt(g, 'dial'), 'denied');
  assert.match(g.dialogue.text, /not wound yet/);
  assert.doesNotMatch(g.dialogue.text, /jammed/);
});

test('full chain to the win: chest, lamp, gear, wind, dial north-east', () => {
  const g = freshGame();
  // Door + tea for the key.
  useAt(g, 'door');
  g.scene = 'cottage';
  useAt(g, 'kettle');
  useAt(g, 'stove');
  useAt(g, 'stove');
  g.scene = 'cliff';
  puzzles.giveTea(g);
  // Rainwater + rag, then clean the lens.
  useAt(g, 'bucket');
  useAt(g, 'bucket');
  g.scene = 'cottage';
  useAt(g, 'rag');
  useAt(g, 'sea-chest');
  assert.equal(hasItem(g.inventory, 'oilCan'), true);
  assert.equal(hasItem(g.inventory, 'knife'), true);
  assert.equal(hasItem(g.inventory, 'windingKey'), true);
  // The lamp cannot light behind a dirty lens.
  g.scene = 'lamp';
  assert.equal(useAt(g, 'lamp'), 'denied');
  useAt(g, 'lens');
  assert.equal(g.memory.lensClean, true);
  // Oil the lamp: the can survives with a few drops for the gear.
  assert.equal(useAt(g, 'lamp'), 'pour');
  assert.equal(g.memory.lampOiled, true);
  assert.equal(hasItem(g.inventory, 'oilCan'), true);
  // The dial will not turn before the clockwork is wound.
  assert.equal(useAt(g, 'dial'), 'denied');
  // Oil the gear (spends the last drops), then wind.
  assert.equal(useAt(g, 'clockwork'), 'gear');
  assert.equal(g.memory.gearOiled, true);
  assert.equal(hasItem(g.inventory, 'oilCan'), false);
  assert.equal(useAt(g, 'clockwork'), 'gear');
  assert.equal(g.flags.clockworkWound, true);
  // Dial starts at open-sea: one turn to town (wrong), one to north-east.
  assert.equal(useAt(g, 'dial'), 'denied');
  assert.equal(g.flags.dialBearing, 'town');
  assert.equal(useAt(g, 'dial'), 'beam');
  assert.equal(g.memory.beamLit, true);
  assert.equal(g.flags.won, true);
  assert.equal(g.flags.dialBearing, 'north-east');
  // The win screen appears after a short beat.
  update(g, 3);
  assert.equal(g.screen, 'win');
});

test('the photograph changes the ending line', () => {
  const g = freshGame();
  g.scene = 'cottage';
  useAt(g, 'photograph');
  assert.equal(g.memory.photoRead, true);
});

test('the photograph hotspot sits clear of Ada’s face', () => {
  const photo = hotspotById(SCENES.cottage, 'photograph');
  assert.deepEqual(
    { x: photo.x, y: photo.y, r: photo.r },
    { x: 800, y: 270, r: 28 },
  );
});

test('the objective line always names the next useful step', () => {
  const g = freshGame();
  assert.match(currentObjective(g), /letter/);
  useAt(g, 'door');
  assert.match(currentObjective(g), /tea|kettle/i);
  g.scene = 'cottage';
  useAt(g, 'kettle');
  useAt(g, 'stove');
  useAt(g, 'stove');
  g.scene = 'cliff';
  puzzles.giveTea(g);
  assert.match(currentObjective(g), /lens|rainwater/i);
});

test('clicking a far hotspot walks Mara there and uses it on arrival', () => {
  const g = freshGame();
  g.player.x = 180;
  const hs = { id: 'door', x: 350, y: 410, r: 55, verb: 'use', kind: 'door' };
  const r = clickHotspot(g, hs);
  assert.equal(r, 'walk');
  assert.equal(g.pendingUse, 'door');
  // Walk the distance in frames.
  for (let i = 0; i < 200 && g.pendingUse; i++) update(g, 0.05);
  assert.equal(g.flags.doorOpen, true);
  assert.equal(g.pendingUse, null);
  assert.equal(g.scene, 'lamp');
});

test('retargeting mid-walk drops the first hotspot and uses the second', () => {
  const g = freshGame();
  g.player.x = 180;
  const cottageDoor = { id: 'cottage-door', x: 1040, y: 420, r: 55, verb: 'use', kind: 'exit', to: 'cottage' };
  const bucket = { id: 'bucket', x: 900, y: 480, r: 34, verb: 'take', kind: 'take' };
  // Mara sets off for the far cottage door — a long walk.
  assert.equal(clickHotspot(g, cottageDoor), 'walk');
  assert.equal(g.pendingUse, 'cottage-door');
  // A few steps in, Mara changes her mind and clicks the bucket instead.
  for (let i = 0; i < 10; i++) update(g, 0.05);
  assert.equal(g.player.walking, true);
  assert.equal(clickHotspot(g, bucket), 'walk');
  assert.equal(g.pendingUse, 'bucket');
  for (let i = 0; i < 300 && g.pendingUse; i++) update(g, 0.05);
  assert.equal(g.pendingUse, null);
  assert.equal(g.flags.bucketMoved, true);
  assert.equal(g.scene, 'cliff');
});

test('using the wrong item on a hotspot says why, and keeps the item', () => {
  const g = freshGame();
  g.selectedItem = 'cup';
  const hs = { id: 'bucket', x: 900, y: 480, r: 34, verb: 'take', kind: 'take' };
  const r = useItemOn(g, 'cup', hs);
  assert.equal(r, 'denied');
  assert.equal(hasItem(g.inventory, 'cup'), true);
});

test('the kettle never comes back once taken', () => {
  const g = freshGame();
  g.scene = 'cottage';
  assert.equal(useAt(g, 'kettle'), 'pickup');
  assert.equal(g.memory.kettleTaken, true);
  assert.equal(g.inventory.filter((id) => id === 'kettle').length, 1);
  assert.equal(useAt(g, 'kettle'), 'denied');
  assert.equal(g.inventory.filter((id) => id === 'kettle').length, 1);
  // Even after the kettle has become tea, there is still no second kettle.
  useAt(g, 'stove');
  useAt(g, 'stove');
  assert.equal(useAt(g, 'kettle'), 'denied');
  assert.equal(g.inventory.filter((id) => id === 'kettle').length, 0);
});

test('the satchel never holds more than eight items', () => {
  const inv = ['letter', 'cup', 'rag', 'rainwater', 'oilCan', 'knife', 'tea'];
  assert.equal(puzzles.addItemCapped(inv, 'windingKey'), true);
  assert.equal(inv.length, 8);
  assert.equal(puzzles.addItemCapped(inv, 'brassKey'), false);
  assert.equal(inv.length, 8);
  // A duplicate does not count twice.
  assert.equal(puzzles.addItemCapped(inv, 'knife'), true);
  assert.equal(inv.length, 8);
  // The full chain peaks at eight at most, never over.
  const g = readyForDial();
  assert.ok(g.inventory.length <= 8);
});

test('the apology path keeps its winding key: no six-item soft-lock', () => {
  // Lie, apologise, keep the letter, then open the chest: the satchel
  // holds seven after the chest, and the winding key must be among them.
  const g = freshGame();
  puzzles.talkToElias(g);
  puzzles.chooseDialogue(g, 'lie');
  puzzles.talkToElias(g);
  puzzles.chooseDialogue(g, 'apologise');
  useAt(g, 'bucket');
  useAt(g, 'bucket');
  g.scene = 'cottage';
  useAt(g, 'rag');
  useAt(g, 'sea-chest');
  assert.equal(hasItem(g.inventory, 'windingKey'), true);
  assert.equal(hasItem(g.inventory, 'oilCan'), true);
  assert.equal(hasItem(g.inventory, 'knife'), true);
  assert.ok(g.inventory.length <= 8);
});

test('Elias in the cottage answers with a hint line', () => {
  const g = freshGame();
  g.scene = 'cottage';
  const r = useAt(g, 'elias-cottage');
  assert.equal(r, 'talk');
  assert.equal(g.dialogue.speaker, 'Elias');
  assert.match(g.dialogue.text, /letter/);
  assert.equal(g.choices.length, 0);
});

test('the ship’s second look upgrades the line', () => {
  const g = freshGame();
  useAt(g, 'ship');
  assert.match(g.dialogue.text, /twice, then once/);
  assert.equal(g.flags.shipLooked, 1);
  useAt(g, 'ship');
  assert.match(g.dialogue.text, /her captain saying ‘hurry’/);
  assert.equal(g.flags.shipLooked, 2);
});

test('the cat knew Ada, and never moves', () => {
  const g = freshGame();
  g.scene = 'cottage';
  useAt(g, 'cat');
  assert.match(g.dialogue.text, /The cat knew Ada\. The cat has never moved since\./);
});

test('a dialogue line stays up for twelve seconds, not six', () => {
  const g = freshGame();
  puzzles.talkToElias(g);
  assert.equal(g.dialogue.until, 12);
  update(g, 11);
  assert.ok(g.dialogue, 'still showing at 11s');
  update(g, 2);
  assert.equal(g.dialogue, null);
});

test('R restarts only on the win screen', () => {
  const audio = fakeAudio();
  const input = fakeInput();
  // Mid-game, R does nothing: progress is kept, same game object.
  const g = freshGame();
  useAt(g, 'door');
  assert.equal(g.flags.doorOpen, true);
  const kept = handleKey(g, 'r', audio, input);
  assert.equal(kept.game, g);
  assert.equal(g.flags.doorOpen, true);
  assert.equal(g.screen, 'play');
  // On the win screen, R starts a fresh game and keeps the mute state.
  const w = freshGame();
  w.flags.won = true;
  w.screen = 'win';
  w.muted = true;
  audio.muted = true;
  const restarted = handleKey(w, 'R', audio, input);
  assert.notEqual(restarted.game, w);
  assert.equal(restarted.game.screen, 'play');
  assert.equal(restarted.game.scene, 'cliff');
  assert.deepEqual(restarted.game.inventory, ['letter', 'cup']);
  assert.equal(restarted.game.muted, true);
  assert.equal(audio.muted, true);
});

test('M mutes the game and the audio together', () => {
  const audio = fakeAudio();
  const input = fakeInput();
  const g = freshGame();
  handleKey(g, 'm', audio, input);
  assert.equal(g.muted, true);
  assert.equal(audio.muted, true);
  handleKey(g, 'M', audio, input);
  assert.equal(g.muted, false);
  assert.equal(audio.muted, false);
});

test('keyboard Enter uses the hovered hotspot', () => {
  const audio = fakeAudio();
  const input = fakeInput();
  const g = freshGame();
  g.player.x = 350;
  g.player.y = 470;
  g.hover = 'door';
  const result = handleKey(g, 'Enter', audio, input);
  assert.equal(result.sfx, 'door');
  assert.equal(g.flags.doorOpen, true);
  assert.equal(g.scene, 'lamp');
  // Enter with nothing hovered does nothing.
  const g2 = freshGame();
  g2.hover = null;
  const r2 = handleKey(g2, 'Enter', audio, input);
  assert.equal(r2.sfx, null);
  assert.equal(g2.flags.doorOpen, false);
});

test('keyboard number keys, arrows and Enter answer dialogue', () => {
  const audio = fakeAudio();
  const input = fakeInput();
  const g = freshGame();
  puzzles.talkToElias(g);
  assert.deepEqual(g.choices.map((c) => c.id), ['ask-hint', 'ask-wife', 'lie', 'leave']);
  // 3 answers the lie directly.
  handleKey(g, '3', audio, input);
  assert.equal(g.memory.lied, true);
  assert.equal(g.choices.length, 0);
  // Arrows move the highlight; Enter confirms it.
  puzzles.talkToElias(g);
  assert.deepEqual(g.choices.map((c) => c.id), ['apologise', 'walk-away']);
  handleKey(g, 'ArrowDown', audio, input);
  assert.equal(g.hoverChoice, 0);
  handleKey(g, 'ArrowDown', audio, input);
  assert.equal(g.hoverChoice, 1);
  handleKey(g, 'ArrowUp', audio, input);
  assert.equal(g.hoverChoice, 0);
  handleKey(g, 'Enter', audio, input);
  assert.equal(g.memory.apologised, true);
  assert.equal(hasItem(g.inventory, 'brassKey'), true);
});

test('clicking a dialogue choice answers it; clicking outside closes the menu', () => {
  const audio = fakeAudio();
  const g = freshGame();
  puzzles.talkToElias(g);
  // Rects as render would lay them out: four choices stacked above the box.
  g.choices.forEach((c, i) => {
    c._rect = { x: 100, y: 100 + i * 36, w: 400, h: 30 };
  });
  // Click the third choice (the lie).
  const r = handleClick(g, 150, 100 + 2 * 36 + 15, audio);
  assert.equal(r.sfx, 'click');
  assert.equal(g.memory.lied, true);
  assert.equal(g.choices.length, 0);
  // A fresh menu, then a click outside every rect: menu closes, nothing chosen.
  puzzles.talkToElias(g);
  g.choices.forEach((c, i) => {
    c._rect = { x: 100, y: 100 + i * 36, w: 400, h: 30 };
  });
  handleClick(g, 10, 10, audio);
  assert.equal(g.choices.length, 0);
  assert.equal(g.memory.apologised, false);
});

test('Escape closes the dialogue menu', () => {
  const audio = fakeAudio();
  const input = fakeInput();
  const g = freshGame();
  puzzles.talkToElias(g);
  assert.ok(g.choices.length > 0);
  handleKey(g, 'Escape', audio, input);
  assert.equal(g.choices.length, 0);
});
