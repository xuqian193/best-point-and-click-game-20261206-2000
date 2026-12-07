// World data: three scenes, their hotspots and exits. A hotspot is a circle
// on the painted scene with a label, a verb (look / talk / use / take), and
// the story text the game answers with. Positions are canvas pixels (1280x720).
export const SCENES = {
  cliff: {
    id: 'cliff',
    name: 'Cliff Path',
    hint: 'The tower door is shut. Elias will not open it for a stranger.',
    walkFloor: 560,
    spawn: { x: 180, y: 470 },
    hotspots: [
      { id: 'door', label: 'Tower Door', x: 350, y: 410, r: 55, verb: 'use', kind: 'door' },
      { id: 'cottage-door', label: 'Cottage', x: 1040, y: 420, r: 55, verb: 'use', kind: 'exit', to: 'cottage' },
      { id: 'ship', label: 'Ship at Sea', x: 765, y: 392, r: 40, verb: 'look', kind: 'look' },
      { id: 'sea', label: 'The Sea', x: 1150, y: 480, r: 40, verb: 'use', kind: 'sea' },
      { id: 'bucket', label: 'Rain Bucket', x: 900, y: 480, r: 34, verb: 'take', kind: 'take' },
      { id: 'elias', label: 'Elias, the Keeper', x: 620, y: 420, r: 56, verb: 'talk', kind: 'npc' },
      { id: 'tower', label: 'The Lighthouse', x: 330, y: 200, r: 70, verb: 'look', kind: 'look' },
    ],
  },
  cottage: {
    id: 'cottage',
    name: "Keeper's Cottage",
    hint: 'Something warm would help Elias think. The stove is lit.',
    walkFloor: 560,
    spawn: { x: 300, y: 470 },
    hotspots: [
      { id: 'stove', label: 'Stove', x: 330, y: 380, r: 60, verb: 'use', kind: 'stove' },
      { id: 'kettle', label: 'Kettle', x: 470, y: 420, r: 36, verb: 'take', kind: 'take' },
      { id: 'sea-chest', label: 'Sea-Chest', x: 950, y: 440, r: 58, verb: 'use', kind: 'chest' },
      { id: 'photograph', label: "Wife's Photograph", x: 800, y: 270, r: 28, verb: 'look', kind: 'look' },
      { id: 'cat', label: 'Cat on the Logbook', x: 665, y: 432, r: 40, verb: 'talk', kind: 'cat' },
      { id: 'rag', label: 'Soft Rag', x: 180, y: 300, r: 32, verb: 'take', kind: 'take' },
      { id: 'door-out', label: 'Back to the Cliff', x: 1140, y: 420, r: 48, verb: 'use', kind: 'exit', to: 'cliff' },
      { id: 'elias-cottage', label: 'Elias, by the Stove', x: 200, y: 420, r: 56, verb: 'talk', kind: 'npc' },
    ],
  },
  lamp: {
    id: 'lamp',
    name: 'Lamp Room',
    hint: 'The lens is filthy, the lamp is dry, and the clockwork is jammed.',
    walkFloor: 560,
    spawn: { x: 220, y: 470 },
    hotspots: [
      { id: 'lens', label: 'Great Lens', x: 640, y: 240, r: 78, verb: 'use', kind: 'lens' },
      { id: 'clockwork', label: 'Clockwork', x: 1000, y: 395, r: 70, verb: 'use', kind: 'clockwork' },
      { id: 'logbook', label: 'Logbook', x: 300, y: 430, r: 44, verb: 'look', kind: 'look' },
      { id: 'lamp', label: 'Lamp', x: 640, y: 400, r: 46, verb: 'use', kind: 'lamp' },
      { id: 'dial', label: 'Beam Dial', x: 830, y: 300, r: 40, verb: 'use', kind: 'dial' },
      { id: 'stairs', label: 'Down the Stairs', x: 1140, y: 440, r: 48, verb: 'use', kind: 'exit', to: 'cliff' },
    ],
  },
};

export function sceneById(id) {
  return SCENES[id];
}

export function hotspotById(scene, id) {
  return scene.hotspots.find((h) => h.id === id);
}
