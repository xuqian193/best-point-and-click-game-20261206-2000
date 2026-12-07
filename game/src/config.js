// The Light That Forgot the Sea — a point and click game.
// Mara, a post-runner, must relight the lighthouse before the ship hits the
// rocks. One night, three rooms, one old keeper who forgets — and remembers.
export const GAME = {
  title: 'The Light That Forgot the Sea',
  width: 1280,
  height: 720,
  // Layout bands (kept apart so no two text rects ever touch):
  // scene 0..520, dialogue 524..624, inventory strip 628..712.
  sceneBottom: 520,
  dialogueTop: 524,
  dialogueBottom: 624,
  inventoryTop: 628,
  inventoryBottom: 712,
};

// Gouache storybook palette: dark teal storm, one warm amber light.
export const PALETTE = {
  skyTop: '#16283d',
  skyMid: '#1d3a4d',
  skyLow: '#274b5c',
  sea: '#17384a',
  seaLight: '#2c5a6e',
  rock: '#3a4148',
  rockDark: '#262c33',
  tower: '#d8cdb4',
  towerShade: '#a89a7c',
  roof: '#5a3b2e',
  amber: '#ffb347',
  amberBright: '#ffd27a',
  beam: 'rgba(255, 179, 71, 0.55)',
  cream: '#f7ead0',
  ink: '#1c2430',
  red: '#c0392b',
  scarf: '#d64541',
  wood: '#6b4a2f',
  woodDark: '#4a3220',
  brass: '#c9a227',
  brassDark: '#8a6d1f',
  leaf: '#4f7a52',
  fog: 'rgba(214, 228, 235, 0.16)',
};

export const WALK_SPEED = 260; // px per second
export const INTERACT_RANGE = 90; // px: how close Mara must stand to use a hotspot

// The ship's bearing, from the logbook. The lens dial has three positions;
// only the middle one (toward the ship) lights the way home.
export const SHIP_BEARING = 'north-east';
export const DIAL_POSITIONS = ['town', 'north-east', 'open-sea'];

export const WIN_TEXT = 'The light is back. The sea remembers.';
