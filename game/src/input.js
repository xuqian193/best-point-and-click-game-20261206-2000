// Edge-triggered input: every mousedown / keydown is latched into a queue,
// so a click faster than one animation frame is never dropped (a fast click
// that lands between two rAF ticks must still count in a point and click game).
export function createInput() {
  return {
    mouseX: 0,
    mouseY: 0,
    mouseInside: false,
    clicks: [], // {x, y} in canvas pixels, consumed once each
    keys: [], // key strings, consumed once each
    held: new Set(),
  };
}

export function attachInput(input, canvas) {
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * canvas.width,
      y: ((e.clientY - r.top) / r.height) * canvas.height,
    };
  };
  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    input.mouseX = p.x;
    input.mouseY = p.y;
    input.mouseInside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouseInside = false;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toCanvas(e);
    input.clicks.push(p);
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    // Tab cycles hotspots in-game; never let it move browser focus away.
    if (e.key === 'Tab') e.preventDefault();
    input.keys.push(e.key);
    input.held.add(e.key);
  });
  window.addEventListener('keyup', (e) => {
    input.held.delete(e.key);
  });
}

// Drain and return this frame's clicks.
export function takeClicks(input) {
  const out = input.clicks;
  input.clicks = [];
  return out;
}

// Drain and return this frame's key presses.
export function takeKeys(input) {
  const out = input.keys;
  input.keys = [];
  return out;
}
