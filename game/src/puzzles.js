// Puzzles: the story chain, one function per hotspot kind. Each step is a
// reason the player already heard — from Elias, the logbook, or the scene —
// never "combine everything with everything". A step that is not ready yet
// answers with the story reason why, never with a silent failure.
import { LINES, eliasGreeting, eliasHint } from './dialogue.js';
import { addItem, removeItem, hasItem } from './inventory.js';
import { SHIP_BEARING, DIAL_POSITIONS } from './config.js';

function say(game, speaker, text) {
  game.dialogue = { speaker, text, until: game.time + 12 };
}

// Add an item only while the satchel has room. The bound is eight, not
// six: eight is the true reachable maximum — letter, cup, tea, rag,
// rainwater, oil can, knife, winding key — reached when Mara takes the
// apology key (letter still in hand) and opens the sea-chest before
// spending the letter. A six-item bound drops the winding key on that
// path and soft-locks the clockwork, so the net sits at eight: it still
// bounds runaway growth, and no reachable step can ever hit it.
// (The canonical cap belongs in inventory.js addItem; this is the puzzle
// side's guard so no story step can ever overfill the strip.)
export function addItemCapped(inv, id) {
  if (inv.includes(id)) return true;
  if (inv.length >= 8) return false;
  addItem(inv, id);
  return true;
}

// Elias remembers the lie: the key stays locked until Mara apologises.
// hotspotId 'elias-cottage' is Elias by the cottage stove: he is warming
// himself there, so he answers with one hint line instead of the full menu.
export function talkToElias(game, hotspotId) {
  const m = game.memory;
  if (hotspotId === 'elias-cottage') {
    say(game, 'Elias', eliasHint(m, game.flags));
    return 'talk';
  }
  game.hoverChoice = null; // a fresh menu starts with no choice highlighted
  if (m.lied && !m.apologised) {
    say(game, 'Elias', eliasGreeting(m));
    game.choices = [
      { id: 'apologise', label: '“I lied. I am sorry.”' },
      { id: 'walk-away', label: 'Say nothing and walk away.' },
    ];
    return;
  }
  say(game, 'Elias', eliasGreeting(m));
  const choices = [
    { id: 'ask-hint', label: '“What should I do next?”' },
    { id: 'ask-wife', label: '“Tell me about Ada.”' },
  ];
  // On a first meeting, Mara can lie about the ship — and Elias will catch
  // her out. The lie is a choice with a memory, not a dead end.
  if (!m.teaGiven && !m.lied) {
    choices.push({ id: 'lie', label: '“The ship has already turned back.”' });
  }
  // The tea step is the one players miss: it is the only step that needs an
  // item armed first, so the menu offers it outright when Mara has tea.
  if (hasItem(game.inventory, 'tea')) {
    choices.push({ id: 'give-tea', label: '“Here — tea, while it is hot.”' });
  }
  choices.push({ id: 'leave', label: '“Thank you.”' });
  game.choices = choices;
}

// A dialogue choice is an act too: it changes memory flags, not just text.
export function chooseDialogue(game, choiceId) {
  const m = game.memory;
  game.choices = [];
  if (choiceId === 'apologise') {
    m.apologised = true;
    // One line, not two say() calls: the second call used to overwrite the
    // first before the player could read Elias forgiving her.
    say(game, 'Elias', `${LINES.apologised} ${LINES.keyGiven}`);
    if (!hasItem(game.inventory, 'brassKey')) addItemCapped(game.inventory, 'brassKey');
    return;
  }
  if (choiceId === 'walk-away') {
    say(game, 'Mara', '(Mara says nothing. The sea keeps coming.)');
    return;
  }
  if (choiceId === 'ask-hint') {
    say(game, 'Elias', eliasHint(m, game.flags));
    return;
  }
  if (choiceId === 'ask-wife') {
    say(game, 'Elias', 'Ada polished that lens every Sunday, rain or shine. She would have liked you, lass.');
    return;
  }
  if (choiceId === 'lie') {
    m.lied = true;
    say(game, 'Elias', LINES.lieTold);
    return;
  }
  if (choiceId === 'give-tea') {
    giveTea(game);
    return;
  }
  say(game, 'Mara', '(Mara nods and gets back to work.)');
}

// The tower door: only the letter opens it. A stranger gets a shut door.
// Once open, Mara walks straight in — one click opens and enters.
export function useDoor(game) {
  if (game.flags.doorOpen) {
    game.scene = 'lamp';
    game.player.x = 220;
    game.player.y = 470;
    say(game, 'Mara', 'Up the stairs. The lamp room smells of oil and old rain.');
    return 'door';
  }
  if (hasItem(game.inventory, 'letter')) {
    removeItem(game.inventory, 'letter');
    game.flags.doorOpen = true;
    say(game, 'Elias', LINES.letterGiven);
    game.scene = 'lamp';
    game.player.x = 220;
    game.player.y = 470;
    return 'door';
  }
  say(game, 'Elias', 'The tower is shut, girl. I open it for the post-runner, and for no one else.');
  return 'denied';
}

// The stove: a cold kettle becomes a hot one; a hot kettle becomes tea.
export function useStove(game) {
  if (hasItem(game.inventory, 'kettle')) {
    removeItem(game.inventory, 'kettle');
    addItemCapped(game.inventory, 'hotKettle');
    say(game, 'Mara', 'The kettle sings on the stove. Steam fogs the window.');
    return 'kettle';
  }
  if (hasItem(game.inventory, 'hotKettle')) {
    removeItem(game.inventory, 'hotKettle');
    addItemCapped(game.inventory, 'tea');
    say(game, 'Mara', 'Tea, poured careful. Two sugars, the way old men like it.');
    return 'pour';
  }
  say(game, 'Mara', 'The stove is lit. It wants a kettle, not a wish.');
  return 'denied';
}

// The rain bucket: it only fills when Mara moves it out from the eaves.
// (The first click teaches the rule; the second click fills it.)
export function useBucket(game) {
  if (hasItem(game.inventory, 'rainwater')) {
    say(game, 'Mara', 'The bucket is already full of clean rainwater.');
    return 'denied';
  }
  if (!game.flags.bucketMoved) {
    game.flags.bucketMoved = true;
    say(game, 'Mara', 'The bucket sits under the eaves — no rain reaches it. Mara drags it into the open.');
    return 'clunk';
  }
  addItemCapped(game.inventory, 'rainwater');
  say(game, 'Mara', LINES.bucketFull);
  return 'pour';
}

// The sea-chest: brass key only, and only after Elias trusts Mara.
export function useChest(game) {
  const m = game.memory;
  if (m.chestOpened) {
    say(game, 'Mara', 'The chest stands open. The oil can and the small knife are already in my satchel.');
    return 'denied';
  }
  if (!hasItem(game.inventory, 'brassKey')) {
    if (m.lied && !m.apologised) {
      say(game, 'Elias', 'That chest stays shut until you tell me the truth, girl.');
    } else {
      say(game, 'Mara', 'Locked. The key is on Elias — and he only gives it to someone he trusts.');
    }
    return 'denied';
  }
  removeItem(game.inventory, 'brassKey');
  m.chestOpened = true;
  addItemCapped(game.inventory, 'oilCan');
  addItemCapped(game.inventory, 'knife');
  addItemCapped(game.inventory, 'windingKey');
  say(game, 'Mara', LINES.chestOpened);
  return 'unlock';
}

// The sea: cold, black, and full of salt. Bare hands take nothing from it.
export function useSea(game) {
  say(game, 'Mara', 'The sea, black and cold. Salt water would scratch the lens — rainwater only.');
  return 'denied';
}

// Fill the empty cup with seawater. The cup keeps its slot — seawater is a
// state of the cup (memory.cupSeawater), not a new inventory item.
export function fillSeawater(game) {
  const m = game.memory;
  if (m.cupSeawater) {
    say(game, 'Mara', 'The cup is already full of seawater.');
    return 'denied';
  }
  m.cupSeawater = true;
  say(game, 'Mara', 'Seawater, cold and salt. The logbook said rainwater only — but it is water.');
  return 'pour';
}

// Seawater on the lens: Elias stops Mara before the glass is scratched.
// The cup is emptied back to an empty cup, and Elias remembers the scare.
export function useLensSeawater(game) {
  const m = game.memory;
  m.lensBroken = true;
  m.cupSeawater = false;
  say(game, 'Elias', LINES.seawaterStopped);
  return 'denied';
}

// The great lens: seawater is a trap the game teaches, rainwater is the cure.
export function useLens(game) {
  const m = game.memory;
  if (m.lensClean) {
    say(game, 'Mara', 'The lens is clear. Through it, the whole sea is sharp.');
    return 'denied';
  }
  if (hasItem(game.inventory, 'rag') && hasItem(game.inventory, 'rainwater')) {
    removeItem(game.inventory, 'rainwater');
    m.lensClean = true;
    say(game, 'Elias', LINES.lensCleaned);
    return 'wipe';
  }
  if (hasItem(game.inventory, 'rag')) {
    say(game, 'Mara', 'The rag is dry. The lens needs rainwater — the logbook says rainwater only.');
    return 'denied';
  }
  say(game, 'Mara', 'Salt and soot, forty years thick. It needs a soft rag and clean water.');
  return 'denied';
}

// The lamp: oil first, then the wick trimmed with the small knife.
export function useLamp(game) {
  const m = game.memory;
  if (m.lampOiled) {
    say(game, 'Mara', 'The lamp is full and trimmed. It only waits for the clockwork.');
    return 'denied';
  }
  if (!m.lensClean) {
    say(game, 'Mara', 'No point lighting a lamp behind a filthy lens. Clean it first.');
    return 'denied';
  }
  if (!hasItem(game.inventory, 'oilCan')) {
    say(game, 'Mara', 'The lamp is dry as a bone. The oil is in the sea-chest.');
    return 'denied';
  }
  if (!hasItem(game.inventory, 'knife')) {
    say(game, 'Mara', 'The wick is ragged. It needs trimming with a small knife.');
    return 'denied';
  }
  // The can keeps a few drops for the jammed gear — it is not spent yet.
  removeItem(game.inventory, 'knife');
  m.lampOiled = true;
  say(game, 'Mara', LINES.lampOiled);
  return 'pour';
}

// The clockwork: oil the jammed gear, then wind it.
export function useClockwork(game) {
  const m = game.memory;
  if (!m.lampOiled) {
    say(game, 'Mara', 'The clockwork turns the lens — but there is no point winding a lamp with no oil.');
    return 'denied';
  }
  if (!m.gearOiled) {
    if (!hasItem(game.inventory, 'oilCan')) {
      say(game, 'Mara', 'The gear is rusted solid. It needs a few drops of oil — but the oil can is spent.');
      return 'denied';
    }
    // The last drops go on the gear; the can is spent now.
    removeItem(game.inventory, 'oilCan');
    m.gearOiled = true;
    say(game, 'Mara', LINES.gearOiled);
    return 'gear';
  }
  if (!hasItem(game.inventory, 'windingKey')) {
    say(game, 'Mara', 'The gear turns free. Now it needs the winding key.');
    return 'denied';
  }
  removeItem(game.inventory, 'windingKey');
  game.flags.clockworkWound = true;
  say(game, 'Mara', 'The clockwork winds with a long, satisfied ratchet. The lens is ready to turn.');
  return 'gear';
}

// The beam dial: three bearings; only the logbook's is right.
export function useDial(game) {
  const m = game.memory;
  if (m.beamLit) {
    say(game, 'Mara', 'The beam holds steady on the ship.');
    return 'denied';
  }
  if (!game.flags.clockworkWound) {
    // Two different stuck states, two different reasons.
    if (!m.gearOiled) {
      say(game, 'Mara', 'The dial will not turn. The clockwork is still jammed.');
    } else {
      say(game, 'Mara', 'The dial will not turn. The gear turns free now, but the clockwork is not wound yet.');
    }
    return 'denied';
  }
  if (!m.lensClean || !m.lampOiled) {
    say(game, 'Mara', 'The lens is not ready. Clean it, oil the lamp, then aim.');
    return 'denied';
  }
  const idx = DIAL_POSITIONS.indexOf(game.flags.dialBearing);
  const next = DIAL_POSITIONS[(idx + 1) % DIAL_POSITIONS.length];
  game.flags.dialBearing = next;
  if (next === SHIP_BEARING) {
    m.beamLit = true;
    game.flags.won = true;
    game.flags.winAt = game.time;
    say(game, 'Elias', LINES.dialRight);
    return 'beam';
  }
  // The wrong-bearing line names where the dial actually points.
  const where = next === 'town'
    ? 'That bearing points at the town.'
    : 'That bearing points out to the open sea.';
  say(game, 'Mara', `${where} The ship is north-east — the logbook says so.`);
  return 'denied';
}

// Giving tea to Elias: the trust step the whole chain turns on.
export function giveTea(game) {
  const m = game.memory;
  if (m.teaGiven) {
    say(game, 'Elias', 'You already warmed me once, lass. Once is enough — the tower needs you now.');
    return 'denied';
  }
  if (!hasItem(game.inventory, 'tea')) {
    say(game, 'Mara', 'Elias is cold and shaking. He needs tea — a hot kettle poured into a cup.');
    return 'denied';
  }
  removeItem(game.inventory, 'tea');
  m.teaGiven = true;
  say(game, 'Elias', LINES.teaGiven);
  if (!hasItem(game.inventory, 'brassKey')) addItemCapped(game.inventory, 'brassKey');
  return 'pour';
}

// Look actions: re-readable scene detail, not filler.
export function lookAt(game, hotspotId) {
  const m = game.memory;
  if (hotspotId === 'photograph') {
    m.photoRead = true;
    say(game, 'Mara', LINES.photo);
    return 'click';
  }
  if (hotspotId === 'ship') {
    // A second look is rewarded, not required: the captain is hurrying now.
    game.flags.shipLooked += 1;
    if (game.flags.shipLooked >= 2) {
      say(game, 'Mara', 'Twice, then once — her captain saying ‘hurry’.');
    } else {
      say(game, 'Mara', LINES.shipLook);
    }
    return 'click';
  }
  if (hotspotId === 'tower') { say(game, 'Mara', LINES.towerLook); return 'click'; }
  if (hotspotId === 'logbook') { say(game, 'Mara', LINES.logbook); return 'click'; }
  if (hotspotId === 'cat') { say(game, 'Cat', LINES.cat); return 'meow'; }
  say(game, 'Mara', 'Worth a look. Worth remembering.');
  return 'click';
}

// Taking loose objects from the scenes.
export function takeItem(game, hotspotId) {
  if (hotspotId === 'kettle') {
    // memory.kettleTaken is the single source of truth: once taken, the
    // kettle never comes back — render hides it on this flag.
    if (game.memory.kettleTaken) {
      say(game, 'Mara', 'The kettle is already in my satchel.');
      return 'denied';
    }
    if (hasItem(game.inventory, 'kettle') || hasItem(game.inventory, 'hotKettle') || hasItem(game.inventory, 'tea')) {
      game.memory.kettleTaken = true;
      say(game, 'Mara', 'The kettle is already in my satchel.');
      return 'denied';
    }
    game.memory.kettleTaken = true;
    addItemCapped(game.inventory, 'kettle');
    say(game, 'Mara', LINES.kettleTaken);
    return 'pickup';
  }
  if (hotspotId === 'rag') {
    if (hasItem(game.inventory, 'rag')) {
      say(game, 'Mara', 'The rag is already in my satchel.');
      return 'denied';
    }
    addItemCapped(game.inventory, 'rag');
    say(game, 'Mara', LINES.ragTaken);
    return 'pickup';
  }
  if (hotspotId === 'bucket') return useBucket(game);
  say(game, 'Mara', 'Nothing to take here.');
  return 'denied';
}
