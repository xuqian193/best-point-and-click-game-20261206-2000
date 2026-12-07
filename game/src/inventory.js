// Inventory: a strip of at most eight objects, each with one story-justified
// use. Items are never combined blindly — each use is a sentence the game
// already told the player (a dialogue line or the logbook).
export const ITEMS = {
  letter: { id: 'letter', name: 'Sealed Letter', color: '#e8dcc0', glyph: '✉' },
  cup: { id: 'cup', name: 'Empty Cup', color: '#b8c4cc', glyph: '◯' },
  tea: { id: 'tea', name: 'Cup of Tea', color: '#d98a3d', glyph: '☕' },
  kettle: { id: 'kettle', name: 'Kettle', color: '#c9d4dc', glyph: '♨' },
  hotKettle: { id: 'hotKettle', name: 'Hot Kettle', color: '#c9d4dc', glyph: '♨' },
  rag: { id: 'rag', name: 'Soft Rag', color: '#e8e0d0', glyph: '▨' },
  rainwater: { id: 'rainwater', name: 'Rainwater', color: '#7fb3d5', glyph: '💧' },
  brassKey: { id: 'brassKey', name: 'Brass Key', color: '#c9a227', glyph: '⚿' },
  oilCan: { id: 'oilCan', name: 'Oil Can', color: '#8a6d1f', glyph: '🛢' },
  knife: { id: 'knife', name: 'Small Knife', color: '#9aa5ad', glyph: '🔪' },
  windingKey: { id: 'windingKey', name: 'Winding Key', color: '#c9a227', glyph: '🔑' },
};

export function createInventory() {
  // Mara starts with the letter and an empty cup: two objects in the strip
  // from the first frame, exactly as the bounty asks the screenshots to show.
  return ['letter', 'cup'];
}

export function addItem(inv, id) {
  if (!inv.includes(id)) inv.push(id);
  return inv;
}

export function removeItem(inv, id) {
  const i = inv.indexOf(id);
  if (i >= 0) inv.splice(i, 1);
  return inv;
}

export function hasItem(inv, id) {
  return inv.includes(id);
}
