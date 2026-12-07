// Cursor: what the pointer says about the hotspot under it. The cursor is
// the game's promise — look, talk, use, take, walk — and it must answer
// before the click, not after. Drawn as an in-game cursor so screenshots
// can show it, and mirrored to the CSS cursor for real play.
export const CURSOR_VERBS = {
  look: { label: 'Look', glyph: '👁' },
  talk: { label: 'Talk', glyph: '💬' },
  use: { label: 'Use', glyph: '✋' },
  take: { label: 'Take', glyph: '✋' },
  door: { label: 'Open', glyph: '🚪' },
  exit: { label: 'Go', glyph: '➜' },
  npc: { label: 'Talk', glyph: '💬' },
  stove: { label: 'Use', glyph: '✋' },
  chest: { label: 'Open', glyph: '🔓' },
  lens: { label: 'Clean', glyph: '✋' },
  lamp: { label: 'Light', glyph: '✋' },
  clockwork: { label: 'Wind', glyph: '⚙' },
  dial: { label: 'Turn', glyph: '↻' },
  cat: { label: 'Pet', glyph: '🐾' },
};

export function cursorForHotspot(hotspot) {
  if (!hotspot) return { label: 'Walk', glyph: '➤' };
  return CURSOR_VERBS[hotspot.kind] || CURSOR_VERBS[hotspot.verb] || { label: 'Use', glyph: '✋' };
}

// CSS cursor mirror: pointer over a hotspot, default elsewhere.
export function cssCursor(game) {
  if (game.screen !== 'play') return 'default';
  if (game.hover) return 'pointer';
  return 'default';
}
