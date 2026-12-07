// Synthesized sound: every effect is built from oscillators and filtered
// noise, so the game needs no audio files and no network request.
export function createAudio() {
  return { ctx: null, muted: false, rainNode: null };
}

function ctxOf(audio) {
  if (!audio.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio.ctx = new AC();
  }
  if (audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function tone(audio, freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (audio.muted) return;
  const ctx = ctxOf(audio);
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(audio, dur, filterFreq, gain = 0.1, when = 0) {
  if (audio.muted) return;
  const ctx = ctxOf(audio);
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

// Named effects, one per interaction so every click answers at once.
export const SFX = {
  click(audio) { tone(audio, 660, 0.06, 'triangle', 0.08); },
  walk(audio) { noiseBurst(audio, 0.08, 900, 0.03); },
  pickup(audio) { tone(audio, 520, 0.09, 'sine', 0.1); tone(audio, 780, 0.12, 'sine', 0.1, 0.07); },
  door(audio) { noiseBurst(audio, 0.35, 300, 0.16); tone(audio, 90, 0.3, 'sine', 0.14); },
  kettle(audio) { tone(audio, 1180, 0.5, 'sine', 0.05); tone(audio, 1240, 0.5, 'sine', 0.05, 0.1); },
  pour(audio) { noiseBurst(audio, 0.4, 1400, 0.07); },
  clunk(audio) { tone(audio, 140, 0.18, 'square', 0.12); noiseBurst(audio, 0.12, 500, 0.1); },
  wipe(audio) { noiseBurst(audio, 0.3, 2400, 0.06); },
  unlock(audio) { tone(audio, 880, 0.08, 'triangle', 0.1); tone(audio, 1320, 0.14, 'triangle', 0.1, 0.09); },
  gear(audio) { tone(audio, 220, 0.12, 'square', 0.08); tone(audio, 330, 0.12, 'square', 0.08, 0.1); },
  beam(audio) {
    tone(audio, 196, 1.2, 'sine', 0.1);
    tone(audio, 294, 1.2, 'sine', 0.08, 0.05);
    tone(audio, 392, 1.6, 'sine', 0.09, 0.15);
    tone(audio, 523, 1.8, 'sine', 0.08, 0.3);
  },
  chime(audio) {
    [523, 659, 784, 1047].forEach((f, i) => tone(audio, f, 0.9, 'sine', 0.09, i * 0.14));
  },
  meow(audio) { tone(audio, 620, 0.18, 'sawtooth', 0.05); tone(audio, 880, 0.22, 'sawtooth', 0.04, 0.16); },
  denied(audio) { tone(audio, 180, 0.15, 'square', 0.07); },
};

// Looping rain bed for the storm scenes. Started once, stopped on win.
export function startRain(audio) {
  if (audio.muted || audio.rainNode) return;
  const ctx = ctxOf(audio);
  if (!ctx) return;
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1100;
  const g = ctx.createGain();
  g.gain.value = 0.035;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start();
  audio.rainNode = { src, g };
}

export function stopRain(audio) {
  if (!audio.rainNode) return;
  try { audio.rainNode.src.stop(); } catch { /* already stopped */ }
  audio.rainNode = null;
}
