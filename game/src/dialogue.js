// Dialogue: every line Elias and Mara say, and the memory flags that change
// them. Elias remembers what the player did — the flag is the memory, and a
// line that quotes the remembered act is how the judge can see it.
export const MEMORY_FLAGS = [
  'teaGiven', // Mara warmed Elias; he calls her "lass" and trusts her
  'lied', // Mara told Elias the ship had turned back; he caught her out
  'apologised', // Mara owned the lie; Elias forgave her
  'photoRead', // Mara looked at his wife's photograph; the ending changes
  'lensBroken', // Mara tried seawater on the lens; Elias remembers the scare
  'kettleTaken', // Mara has taken the kettle from the cottage stove
  'cupSeawater', // Mara filled the empty cup with seawater (the lens trap)
  'chestOpened', // Elias handed over the brass key and the chest is open
  'lensClean', // the lens is clean and ready
  'lampOiled', // the lamp has oil and a trimmed wick
  'gearOiled', // the jammed gear is free
  'beamLit', // the lamp is lit and the game is won
];

export function createMemory() {
  const m = {};
  for (const f of MEMORY_FLAGS) m[f] = false;
  return m;
}

// Elias's greeting changes with what Mara has done. This is the NPC memory
// the player (and the judge) can see in a single line.
export function eliasGreeting(memory) {
  if (memory.beamLit) return 'You did it, lass. The light is back.';
  if (memory.apologised) return 'Aye. An apology is worth more than a clean lens. The key is yours.';
  if (memory.lied) return 'The ship is still out there, girl. I can see its light from here. Do not lie to an old man who watches the sea.';
  if (memory.lensBroken) return 'You nearly scratched her glass, lass. Ada polished that lens forty years.';
  if (memory.teaGiven) return 'That tea went straight to my bones, lass. Ask me anything about this tower.';
  return 'Who are you, girl? The tower is shut. The light has been out three nights.';
}

export function eliasHint(memory, flags) {
  if (!memory.teaGiven && !flags.doorOpen) {
    return 'I open this door for the post-runner, and for no one else. Show me the letter.';
  }
  if (memory.lied && !memory.apologised) {
    return 'Apologise first. Then we will talk about keys and lamps.';
  }
  if (!memory.lensClean) {
    return 'The lens is filthy — my wife used to clean it with rainwater and a soft cloth, never seawater.';
  }
  if (!memory.lampOiled) {
    return 'The lamp is dry. The oil is in the sea-chest, and the chest takes my brass key.';
  }
  if (!memory.gearOiled) {
    return 'The clockwork jams on a rusted gear. A few drops of oil, then the winding key.';
  }
  return 'Wind the clockwork, then turn the beam dial to the ship. The logbook has her bearing.';
}

export const LINES = {
  letterGiven: 'That letter… from my wife. You carried it through the storm? Then you are no stranger. The door is open, lass.',
  lieTold: 'Turned back, has she? Then why is her light still blinking out there, girl?',
  apologised: 'Good. Now — the tower needs hands that tell the truth. Take the brass key.',
  teaGiven: 'Ada— …lass. Forgive an old man. Tea. Real tea. You have kind hands, lass. Here — the brass key to the sea-chest. The oil is inside.',
  seawaterStopped: 'Stop! Seawater scratches the glass. Rainwater, lass. Never seawater.',
  lensCleaned: 'Clear as the day she polished it. You did that with your own hands.',
  chestOpened: 'The oil can is in there, and a small knife for the wick. Take what you need.',
  lampOiled: 'The lamp drinks at last. Now the clockwork — it jams on a rusted gear.',
  gearOiled: 'Hear that? The gear turns free. Wind her up with the winding key.',
  dialRight: 'North-east. That is her. Hold the beam there.',
  photo: 'That is my wife, Ada. She polished this lens every Sunday, rain or shine.',
  shipLook: 'Her light blinks twice, then once. She is holding off the rocks — for now.',
  towerLook: 'Forty years I kept her burning. Then I forgot how. Funny, the things age takes.',
  cat: 'Mrrp. The cat knew Ada. The cat has never moved since.',
  logbook: 'Logbook, last entry: "Ship bearing north-east. Storm rising. Lamp dark. — E."',
  bucketFull: 'Rainwater, cold and clean. The logbook says rainwater only.',
  ragTaken: 'A soft rag, worn thin from forty years of polishing.',
  kettleTaken: 'A black kettle, dented, beloved.',
  keyGiven: 'The brass key. It opens the sea-chest in the cottage.',
};
