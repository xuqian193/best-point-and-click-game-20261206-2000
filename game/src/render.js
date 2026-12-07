// Render: every pixel is painted here with canvas gradients and shapes —
// gouache storybook art, no image files, no network. Layout bands are
// fixed so no two text rects ever share a baseline or touch:
// scene 0..520, dialogue 524..624, inventory 628..712.
import { GAME, PALETTE, WIN_TEXT } from './config.js';
import { sceneOf, currentObjective } from './sim.js';
import { ITEMS } from './inventory.js';
import { cursorForHotspot } from './cursor.js';
import { LINES } from './dialogue.js';
import { mulberry32 } from './random.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left', stroke = null) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (stroke) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = stroke;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function speckle(ctx, rng, x0, y0, x1, y1, n, color, alpha) {
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  for (let i = 0; i < n; i++) {
    const x = x0 + rng() * (x1 - x0);
    const y = y0 + rng() * (y1 - y0);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
}

// ---- characters: readable by silhouette at 250 px wide ----

export function drawMara(ctx, x, y, facing, walking, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * scale, scale);
  const bob = walking ? Math.sin(t * 14) * 3 : Math.sin(t * 2) * 1;
  // Ground shadow + a faint warm bounce off the floor, so she stands on
  // stone instead of floating on it.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 20, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.12)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 14, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat: dark, flared, the body of the silhouette.
  ctx.fillStyle = '#232a33';
  ctx.beginPath();
  ctx.moveTo(-13, 0);
  ctx.quadraticCurveTo(-16, -42, -8, -52);
  ctx.lineTo(8, -52);
  ctx.quadraticCurveTo(16, -42, 13, 0);
  ctx.closePath();
  ctx.fill();
  // Warm rim light on the facing edge: the lamp / lantern catches her.
  ctx.strokeStyle = 'rgba(255, 210, 122, 0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(12, -2);
  ctx.quadraticCurveTo(15, -28, 9, -50);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -62, 11, -0.9, 0.9);
  ctx.stroke();
  // Head + tied-back hair.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -62, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(0, -64, 11, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-11, -66, 5, 18); // hair tie tail
  // The red scarf: the one red thing in the game, Mara's signature.
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(-12, -52, 24, 7);
  const flutter = walking ? Math.sin(t * 14) * 5 : Math.sin(t * 2) * 2;
  ctx.beginPath();
  ctx.moveTo(-10, -46);
  ctx.lineTo(-22 - flutter, -30 + bob);
  ctx.lineTo(-14, -44);
  ctx.closePath();
  ctx.fill();
  // Satchel strap + bag.
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -50);
  ctx.lineTo(8, -34);
  ctx.stroke();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(4, -36, 12, 10);
  // Legs.
  const step = walking ? Math.sin(t * 14) * 6 : 0;
  ctx.strokeStyle = '#1c2430';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(-4 + step, 0);
  ctx.moveTo(4, -2);
  ctx.lineTo(4 - step, 0);
  ctx.stroke();
  ctx.restore();
}

export function drawElias(ctx, x, y, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Ground shadow + faint warm bounce, so he stands on stone.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.12)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 15, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tall, thin, stooped: long coat, white beard, lantern in hand.
  ctx.fillStyle = '#4a4238';
  ctx.beginPath();
  ctx.moveTo(-15, 0);
  ctx.quadraticCurveTo(-19, -58, -9, -72);
  ctx.lineTo(9, -72);
  ctx.quadraticCurveTo(19, -58, 15, 0);
  ctx.closePath();
  ctx.fill();
  // Warm rim light on the lantern side of the coat.
  ctx.strokeStyle = 'rgba(255, 210, 122, 0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.quadraticCurveTo(18, -40, 10, -70);
  ctx.stroke();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -82, 11, 0, Math.PI * 2);
  ctx.fill();
  // White beard.
  ctx.fillStyle = '#e8e8e0';
  ctx.beginPath();
  ctx.moveTo(-9, -76);
  ctx.quadraticCurveTo(0, -58, 9, -76);
  ctx.quadraticCurveTo(0, -70, -9, -76);
  ctx.closePath();
  ctx.fill();
  // Wide-brim hat.
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(-14, -92, 28, 4);
  ctx.fillRect(-8, -104, 16, 13);
  // Lantern, warm and swinging.
  const swing = Math.sin(t * 1.4) * 4;
  ctx.strokeStyle = '#2e2a24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -60);
  ctx.lineTo(22 + swing, -44);
  ctx.stroke();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(22 + swing, -38, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
  ctx.beginPath();
  ctx.arc(22 + swing, -38, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCat(ctx, x, y, t, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8a6d4f';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-20, -8, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-27, -15);
  ctx.lineTo(-24, -22);
  ctx.lineTo(-20, -15);
  ctx.moveTo(-15, -16);
  ctx.lineTo(-13, -23);
  ctx.lineTo(-10, -16);
  ctx.closePath();
  ctx.fill();
  // Two vertical-slit pupils: the cat watches, even if it never moves.
  ctx.fillStyle = '#1c2430';
  ctx.beginPath();
  ctx.ellipse(-24, -10, 1.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-16, -10, 1.5, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tail curls slowly.
  const wag = Math.sin(t * 1.2) * 4;
  ctx.strokeStyle = '#8a6d4f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.quadraticCurveTo(36, -8 + wag, 30, -16 + wag);
  ctx.stroke();
  // A small white tip on the tail.
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.arc(30, -16 + wag, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- scenes ----

function drawRain(ctx, game) {
  ctx.strokeStyle = 'rgba(214, 228, 235, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const d of game.rain) {
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x - d.len * 0.18, d.y + d.len);
  }
  ctx.stroke();
}

function drawCliff(ctx, game, rng) {
  const t = game.time;
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.6, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 520);
  // Moon: a shaded disc with pale craters, a thin cloud slicing across it.
  const moonGrad = ctx.createRadialGradient(1072, 82, 4, 1080, 90, 28);
  moonGrad.addColorStop(0, '#fbfdff');
  moonGrad.addColorStop(0.75, '#eef2f5');
  moonGrad.addColorStop(1, '#c9d2d8');
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.arc(1080, 90, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160, 172, 180, 0.35)';
  ctx.beginPath();
  ctx.arc(1070, 82, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1090, 96, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1084, 78, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240, 244, 248, 0.18)';
  ctx.beginPath();
  ctx.arc(1080, 90, 52, 0, Math.PI * 2);
  ctx.fill();
  // A wisp of cloud cuts diagonally across the moon's lower half.
  ctx.fillStyle = 'rgba(38, 62, 84, 0.45)';
  ctx.beginPath();
  ctx.ellipse(1080, 104, 34, 7, -0.35, 0, Math.PI * 2);
  ctx.fill();
  // Sea: dark, with painted wave strokes.
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(0, 380, 1280, 140);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const y = 400 + i * 9;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 80) {
      const yy = y + Math.sin((x + i * 60 + t * 30) / 90) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // The ship at the horizon: a small hull and mast, her light blinking
  // twice, then once, holding off the rocks.
  const blink = (Math.floor(t * 1.2) % 3) < 2;
  ctx.fillStyle = '#101820';
  ctx.fillRect(730, 396, 64, 10);
  ctx.fillRect(758, 366, 6, 32);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(764, 368);
  ctx.lineTo(764, 396);
  ctx.lineTo(798, 396);
  ctx.closePath();
  ctx.fill();
  if (blink) {
    ctx.fillStyle = PALETTE.amberBright;
    ctx.beginPath();
    ctx.arc(761, 362, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 210, 122, 0.3)';
    ctx.beginPath();
    ctx.arc(761, 362, 15, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rocks.
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(0, 430);
  ctx.quadraticCurveTo(300, 400, 560, 470);
  ctx.quadraticCurveTo(900, 520, 1280, 460);
  ctx.lineTo(1280, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(0, 470);
  ctx.quadraticCurveTo(400, 440, 760, 490);
  ctx.lineTo(1280, 500);
  ctx.lineTo(1280, 520);
  ctx.closePath();
  ctx.fill();
  // The lighthouse tower: the focal point, left of centre.
  ctx.fillStyle = PALETTE.tower;
  ctx.beginPath();
  ctx.moveTo(280, 470);
  ctx.lineTo(310, 140);
  ctx.lineTo(390, 140);
  ctx.lineTo(420, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerShade;
  ctx.fillRect(310, 140, 16, 330);
  // Tower bands.
  ctx.fillStyle = PALETTE.roof;
  ctx.fillRect(296, 250, 108, 22);
  ctx.fillRect(288, 360, 124, 22);
  // Lamp room: dark while the light is out.
  ctx.fillStyle = game.memory.beamLit ? PALETTE.amberBright : '#232a33';
  ctx.fillRect(312, 96, 76, 44);
  ctx.strokeStyle = '#1c2430';
  ctx.lineWidth = 4;
  ctx.strokeRect(312, 96, 76, 44);
  ctx.beginPath();
  ctx.moveTo(312, 96);
  ctx.lineTo(300, 78);
  ctx.lineTo(400, 78);
  ctx.lineTo(388, 96);
  ctx.closePath();
  ctx.fillStyle = PALETTE.roof;
  ctx.fill();
  // The tower door: an arched door at the tower's base, warm light inside.
  ctx.fillStyle = game.flags.doorOpen ? PALETTE.amber : '#1c2430';
  ctx.beginPath();
  ctx.moveTo(322, 470);
  ctx.lineTo(322, 420);
  ctx.quadraticCurveTo(350, 392, 378, 420);
  ctx.lineTo(378, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1c2430';
  ctx.lineWidth = 4;
  ctx.stroke();
  if (game.memory.beamLit) {
    const ang = Math.sin(game.beamSweep) * 0.12 - 0.05;
    ctx.save();
    ctx.translate(350, 118);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 900, 0);
    beam.addColorStop(0, 'rgba(255, 210, 122, 0.75)');
    beam.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(900, -70);
    ctx.lineTo(900, 70);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Cottage, warm windows, right side.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(980, 380, 200, 90);
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(960, 384);
  ctx.lineTo(1080, 320);
  ctx.lineTo(1200, 384);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(1010, 410, 34, 30);
  ctx.fillRect(1110, 410, 34, 30);
  ctx.fillStyle = 'rgba(255, 179, 71, 0.25)';
  ctx.fillRect(1000, 400, 54, 50);
  ctx.fillRect(1100, 400, 54, 50);
  // Rain bucket under the eaves, warm wood with brass hoops and a handle.
  // A small reflective puddle under it catches the cottage light.
  ctx.fillStyle = 'rgba(160, 200, 220, 0.28)';
  ctx.beginPath();
  ctx.ellipse(900, 488, 34, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(880, 458, 40, 26);
  ctx.fillStyle = '#5a3f26';
  ctx.fillRect(880, 458, 6, 26);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(880, 462, 40, 3);
  ctx.fillRect(880, 477, 40, 3);
  ctx.strokeStyle = '#3a4148';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(900, 458, 14, Math.PI, 0);
  ctx.stroke();
  if (game.flags.bucketMoved) {
    ctx.fillStyle = '#7fb3d5';
    ctx.fillRect(883, 460, 34, 8);
  }
  // Fog wash + brush speckle.
  ctx.fillStyle = PALETTE.fog;
  ctx.fillRect(0, 300, 1280, 220);
  speckle(ctx, rng, 0, 0, 1280, 520, 260, '#ffffff', 0.05);
  drawRain(ctx, game);
  // Elias stands by the door.
  drawElias(ctx, 620, 470, t);
}

function drawCottage(ctx, game, rng) {
  const t = game.time;
  // Warm interior: wood walls, firelight from the left.
  const wall = ctx.createLinearGradient(0, 0, 0, 520);
  wall.addColorStop(0, '#7a5a38');
  wall.addColorStop(1, '#5a3f26');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 520);
  ctx.fillStyle = '#4a3220';
  for (let x = 0; x < 1280; x += 128) ctx.fillRect(x, 0, 6, 520);
  // Floor.
  ctx.fillStyle = '#3d2a18';
  ctx.fillRect(0, 440, 1280, 80);
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 2;
  for (let y = 452; y < 520; y += 18) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Fishing net hung on the left wall, and dried flowers by the rag hook.
  ctx.strokeStyle = 'rgba(214, 196, 160, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(80 + i * 24, 120);
    ctx.lineTo(176 - i * 24, 210);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(176 - i * 24, 120);
    ctx.lineTo(80 + i * 24, 210);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(250, 150);
  ctx.lineTo(250, 196);
  ctx.stroke();
  ctx.fillStyle = '#b08a4f';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(242 + i * 4, 182 + (i % 2) * 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Window: taller and brighter, the storm outside — rain on the glass,
  // a dark sea at its foot, and one small ship light blinking far off,
  // dim enough never to outshine the stove.
  ctx.fillStyle = PALETTE.skyMid;
  ctx.fillRect(560, 110, 170, 170);
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(560, 240, 170, 40);
  ctx.strokeStyle = PALETTE.seaLight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(560, 248);
  ctx.quadraticCurveTo(645, 242, 730, 248);
  ctx.stroke();
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 8;
  ctx.strokeRect(560, 110, 170, 170);
  ctx.beginPath();
  ctx.moveTo(645, 110);
  ctx.lineTo(645, 280);
  ctx.moveTo(560, 195);
  ctx.lineTo(730, 195);
  ctx.stroke();
  // Rain streaks down the glass.
  ctx.strokeStyle = 'rgba(214, 228, 235, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const x = 570 + (i * 47) % 150;
    const y = 120 + (i * 53) % 140;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 14);
  }
  ctx.stroke();
  // The ship's light, blinking twice then once, far out at sea.
  const shipBlink = (Math.floor(t * 1.2) % 3) < 2;
  if (shipBlink) {
    ctx.fillStyle = 'rgba(255, 210, 122, 0.85)';
    ctx.beginPath();
    ctx.arc(700, 258, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 210, 122, 0.25)';
    ctx.beginPath();
    ctx.arc(700, 258, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Photographs on the wall: Ada, and the tower in better days. Ada's
  // frame is centred on her hotspot (800, 270), so the ring circles her
  // portrait instead of blank wall; the label pill drops below the frames.
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(765, 225, 70, 90);
  ctx.fillRect(855, 225, 70, 90);
  // Ada: a small portrait — hair, face, shoulders.
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(800, 257, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(800, 259, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a6a8a';
  ctx.beginPath();
  ctx.moveTo(780, 307);
  ctx.quadraticCurveTo(800, 277, 820, 307);
  ctx.closePath();
  ctx.fill();
  // The tower, in better days.
  ctx.fillStyle = '#d8cdb4';
  ctx.fillRect(883, 260, 14, 45);
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(881, 250, 18, 10);
  ctx.fillStyle = '#5a6a7a';
  ctx.fillRect(865, 295, 50, 10);
  // Stove with fire: a tall flame, big enough to read at a glance.
  ctx.fillStyle = '#1c2430';
  ctx.fillRect(280, 330, 110, 110);
  ctx.fillStyle = '#ffb347';
  const flick = Math.sin(t * 9) * 4;
  ctx.beginPath();
  ctx.moveTo(296, 412);
  ctx.quadraticCurveTo(312, 356 + flick, 335, 412);
  ctx.quadraticCurveTo(352, 380 + flick, 372, 412);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d64541';
  ctx.beginPath();
  ctx.moveTo(312, 412);
  ctx.quadraticCurveTo(326, 378 + flick, 352, 412);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.14)';
  ctx.beginPath();
  ctx.arc(335, 380, 90, 0, Math.PI * 2);
  ctx.fill();
  // Kettle on the stove (until taken).
  if (!game.memory.kettleTaken && !game.inventory.includes('kettle') && !game.inventory.includes('hotKettle') && !game.inventory.includes('tea')) {
    ctx.fillStyle = '#3a3f45';
    ctx.beginPath();
    ctx.arc(470, 420, 22, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(448, 420, 44, 8);
  }
  // Table with the logbook and the cat, big enough to see.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(560, 440, 180, 14);
  ctx.fillRect(575, 454, 12, 60);
  ctx.fillRect(713, 454, 12, 60);
  ctx.fillStyle = '#2e4a3a';
  ctx.fillRect(600, 420, 60, 20);
  drawCat(ctx, 690, 436, t, 1.35);
  // Sea-chest: a brass-bound box with a domed lid and a keyhole.
  ctx.fillStyle = '#5a3b22';
  ctx.fillRect(900, 412, 110, 58);
  ctx.fillStyle = '#7a5a38';
  ctx.beginPath();
  ctx.moveTo(900, 412);
  ctx.quadraticCurveTo(955, 372, 1010, 412);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(908, 412, 8, 58);
  ctx.fillRect(994, 412, 8, 58);
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.arc(955, 440, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(952, 440, 6, 10);
  if (game.memory.chestOpened) {
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(910, 386, 90, 16);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(908, 400, 8, 12);
    ctx.fillRect(994, 400, 8, 12);
  }
  // Doorway back to the cliff: a dark frame with storm light beyond.
  ctx.fillStyle = '#2e1f10';
  ctx.fillRect(1110, 330, 70, 140);
  ctx.fillStyle = PALETTE.skyMid;
  ctx.fillRect(1120, 340, 50, 130);
  ctx.fillStyle = 'rgba(255, 210, 122, 0.7)';
  ctx.beginPath();
  ctx.arc(1145, 360, 5, 0, Math.PI * 2);
  ctx.fill();
  // Soft rag on a hook.
  if (!game.inventory.includes('rag')) {
    ctx.fillStyle = '#e8e0d0';
    ctx.fillRect(168, 280, 26, 44);
    ctx.beginPath();
    ctx.moveTo(168, 280);
    ctx.lineTo(194, 280);
    ctx.lineTo(190, 324);
    ctx.lineTo(172, 324);
    ctx.closePath();
    ctx.fill();
  }
  // Hanging lantern: a small warm practical light, hung on a cord with a
  // little shade so its halo reads as a lamp, not a floating disc.
  ctx.strokeStyle = '#2e1f10';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 76);
  ctx.stroke();
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.moveTo(626, 76);
  ctx.lineTo(654, 76);
  ctx.lineTo(648, 88);
  ctx.lineTo(632, 88);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.05)';
  ctx.beginPath();
  ctx.arc(640, 90, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(640, 90, 12, 0, Math.PI * 2);
  ctx.fill();
  speckle(ctx, rng, 0, 0, 1280, 520, 140, '#000000', 0.06);
  // Elias warms himself by the stove, clear of its ring.
  drawElias(ctx, 200, 470, t);
}

function drawLampRoom(ctx, game, rng) {
  const t = game.time;
  // Circular room: deep teal walls, brass ring, the great window.
  const wall = ctx.createLinearGradient(0, 0, 0, 520);
  wall.addColorStop(0, '#1f4256');
  wall.addColorStop(1, '#14273a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 520);
  // A faded sea chart on the left wall: beige paper, a compass rose, a
  // few plotted courses. It hangs clear of the logbook stand (x=300).
  ctx.fillStyle = 'rgba(216, 205, 180, 0.92)';
  ctx.fillRect(130, 130, 120, 100);
  ctx.strokeStyle = 'rgba(90, 70, 40, 0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(130, 130, 120, 100);
  ctx.strokeStyle = 'rgba(90, 70, 40, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(190, 180, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.moveTo(190 + Math.cos(a) * 6, 180 + Math.sin(a) * 6);
    ctx.lineTo(190 + Math.cos(a) * 18, 180 + Math.sin(a) * 18);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120, 60, 40, 0.75)';
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(140, 220);
  ctx.lineTo(175, 195);
  ctx.lineTo(215, 205);
  ctx.lineTo(240, 175);
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, 'N', 190, 152, 'bold 12px Georgia, serif', 'rgba(90, 70, 40, 0.9)', 'center');
  // Window: the storm sea beyond.
  ctx.fillStyle = PALETTE.sea;
  ctx.beginPath();
  ctx.arc(640, 240, 150, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(640, 240, 150, 0, Math.PI * 2);
  ctx.stroke();
  // One thin vertical mullion only, split around the lens so no cross
  // runs through the glass: the window must not read as a target.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(640, 90);
  ctx.lineTo(640, 136);
  ctx.moveTo(640, 344);
  ctx.lineTo(640, 390);
  ctx.stroke();
  // A small boat in the window's sea, lower right, her lamp blinking —
  // dimmer than the lens, so she never steals the focus.
  const boatBlink = (Math.floor(t * 1.2) % 3) < 2;
  ctx.fillStyle = '#101820';
  ctx.fillRect(714, 332, 28, 6);
  ctx.fillRect(727, 314, 3, 20);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(730, 316);
  ctx.lineTo(730, 332);
  ctx.lineTo(742, 332);
  ctx.closePath();
  ctx.fill();
  if (boatBlink) {
    ctx.fillStyle = PALETTE.amberBright;
    ctx.beginPath();
    ctx.arc(728, 311, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 210, 122, 0.3)';
    ctx.beginPath();
    ctx.arc(728, 311, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rain on the glass.
  ctx.strokeStyle = 'rgba(214, 228, 235, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 20; i++) {
    const x = 510 + (i * 53) % 260;
    const y = 110 + (i * 37) % 240;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 14);
  }
  ctx.stroke();
  // The great lens: brass rings around a glass disc.
  const lensX = 640;
  const lensY = 240;
  const clean = game.memory.lensClean;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(lensX, lensY, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(lensX, lensY, 72, 0, Math.PI * 2);
  ctx.stroke();
  const glass = ctx.createRadialGradient(lensX, lensY, 10, lensX, lensY, 70);
  if (clean) {
    glass.addColorStop(0, 'rgba(255, 240, 200, 0.95)');
    glass.addColorStop(1, 'rgba(255, 210, 122, 0.55)');
  } else {
    glass.addColorStop(0, 'rgba(120, 130, 120, 0.85)');
    glass.addColorStop(1, 'rgba(70, 80, 75, 0.75)');
  }
  // A clean lens throws a soft warm glow out past its brass rings.
  if (clean) {
    ctx.fillStyle = 'rgba(255, 210, 122, 0.16)';
    ctx.beginPath();
    ctx.arc(lensX, lensY, 108, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(lensX, lensY, 70, 0, Math.PI * 2);
  ctx.fill();
  // One diagonal highlight arc across the glass, plus a bright edge ring.
  ctx.strokeStyle = clean ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(lensX, lensY, 52, -2.4, -1.2);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.strokeStyle = clean ? 'rgba(255, 240, 200, 0.6)' : 'rgba(255, 240, 200, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(lensX, lensY, 68, 0, Math.PI * 2);
  ctx.stroke();
  if (!clean) {
    // Salt and soot in irregular blotches, not parallel streaks.
    ctx.fillStyle = 'rgba(40, 45, 40, 0.45)';
    const blobs = [
      [-30, -25, 22, 10, 0.4], [15, 8, 18, 12, -0.3], [32, -32, 12, 8, 0.2],
      [-6, 34, 20, 9, -0.2], [38, 22, 10, 14, 0.5], [-42, 12, 12, 9, 0.1],
    ];
    for (const [bx, by, rx, ry, rot] of blobs) {
      ctx.beginPath();
      ctx.ellipse(lensX + bx, lensY + by, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(220, 225, 215, 0.22)';
    ctx.beginPath();
    ctx.arc(lensX - 18, lensY - 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lensX + 26, lensY + 30, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // The lamp under the lens: a brass lamp on a pedestal, flame when oiled.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(624, 400, 32, 22);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(606, 376, 68, 26);
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(628, 360, 24, 18);
  if (game.memory.lampOiled) {
    ctx.fillStyle = PALETTE.amberBright;
    ctx.beginPath();
    ctx.arc(640, 352, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 210, 122, 0.35)';
    ctx.beginPath();
    ctx.arc(640, 352, 28, 0, Math.PI * 2);
    ctx.fill();
  }
  // The beam, once lit, pours out of the window.
  if (game.memory.beamLit) {
    const ang = Math.sin(game.beamSweep) * 0.1;
    ctx.save();
    ctx.translate(640, 240);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, 640, 0);
    beam.addColorStop(0, 'rgba(255, 210, 122, 0.8)');
    beam.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(640, -140);
    ctx.lineTo(640, 140);
    ctx.lineTo(0, 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Clockwork: brass gears on the right wall, meshed together.
  const gearSpin = game.flags.clockworkWound ? t * 0.8 : 0;
  drawGear(ctx, 968, 408, 40, gearSpin, game.memory.gearOiled);
  drawGear(ctx, 1036, 350, 26, -gearSpin * 1.5, game.memory.gearOiled);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(920, 460, 180, 16);
  // Stairs down: a dark arched doorway at the right edge.
  ctx.fillStyle = '#1c2430';
  ctx.beginPath();
  ctx.moveTo(1112, 470);
  ctx.lineTo(1112, 400);
  ctx.quadraticCurveTo(1140, 372, 1168, 400);
  ctx.lineTo(1168, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Beam dial: three bearings, the needle on the current one.
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.arc(830, 300, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  ctx.stroke();
  const dialAngles = { town: -0.9, 'north-east': 0, 'open-sea': 0.9 };
  const a = dialAngles[game.flags.dialBearing] || 0;
  ctx.strokeStyle = PALETTE.amberBright;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(830, 300);
  ctx.lineTo(830 + Math.sin(a) * 26, 300 - Math.cos(a) * 26);
  ctx.stroke();
  text(ctx, 'BEAM', 830, 348, 'bold 13px Georgia, serif', PALETTE.cream, 'center');
  // Logbook on its stand, left.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(260, 430, 90, 12);
  ctx.fillRect(268, 442, 10, 60);
  ctx.fillRect(332, 442, 10, 60);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(268, 404, 74, 30);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(276, 412 + i * 8);
    ctx.lineTo(334, 412 + i * 8);
    ctx.stroke();
  }
  // Hanging lantern: hung on a cord from the ceiling, with a little shade
  // and a bulb, so its halo reads as a lamp, not a floating grey disc.
  ctx.strokeStyle = '#2e2a24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 40);
  ctx.stroke();
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.moveTo(626, 40);
  ctx.lineTo(654, 40);
  ctx.lineTo(648, 52);
  ctx.lineTo(632, 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 179, 71, 0.06)';
  ctx.beginPath();
  ctx.arc(640, 60, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.arc(640, 60, 8, 0, Math.PI * 2);
  ctx.fill();
  // Floor.
  ctx.fillStyle = '#3d2a18';
  ctx.fillRect(0, 470, 1280, 50);
  speckle(ctx, rng, 0, 0, 1280, 520, 160, '#000000', 0.07);
}

function drawGear(ctx, x, y, r, angle, oiled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = oiled ? PALETTE.brass : '#7a6a45';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a + 0.2) * r, Math.sin(a + 0.2) * r);
    ctx.lineTo(Math.cos(a + 0.2) * r * 0.7, Math.sin(a + 0.2) * r * 0.7);
  }
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- HUD: objective, hotspots, dialogue, inventory ----

function drawObjective(ctx, game) {
  const label = currentObjective(game);
  ctx.font = 'bold 16px Georgia, serif';
  const w = Math.min(900, ctx.measureText(label).width + 28);
  ctx.fillStyle = 'rgba(20, 28, 38, 0.85)';
  rr(ctx, 16, 14, w, 30, 15);
  ctx.fill();
  text(ctx, '➤ ' + label, 30, 30, 'bold 16px Georgia, serif', PALETTE.cream);
  text(ctx, game.scene === 'cliff' ? 'Cliff Path' : game.scene === 'cottage' ? "Keeper's Cottage" : 'Lamp Room',
    1264, 30, 'bold 15px Georgia, serif', 'rgba(247, 234, 208, 0.8)', 'right');
}

function drawHotspots(ctx, game) {
  const scene = sceneOf(game);
  const t = game.time;
  for (const h of scene.hotspots) {
    // A taken object leaves no hotspot behind: its ring would circle air.
    if (h.kind === 'take' && takenAlready(game, h.id)) continue;
    const hovered = game.hover === h.id;
    const pulse = 0.5 + 0.5 * Math.sin(t * 3 + h.x);
    // The lens ring hugs its inner brass circle (r=72), not the hotspot's
    // r=78: a ring plus the window bars must never read as a gunsight.
    const ringR = h.id === 'lens' ? 72 : h.r;
    // Glow ring: the hotspot must look usable in a still frame.
    ctx.strokeStyle = hovered ? PALETTE.amberBright : `rgba(255, 210, 122, ${0.45 + pulse * 0.35})`;
    ctx.lineWidth = hovered ? 4 : 3;
    ctx.beginPath();
    ctx.arc(h.x, h.y, ringR * (hovered ? 1.06 : 1), 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = hovered ? 'rgba(255, 210, 122, 0.22)' : 'rgba(255, 210, 122, 0.08)';
    ctx.beginPath();
    ctx.arc(h.x, h.y, ringR, 0, Math.PI * 2);
    ctx.fill();
    // Sparkle dot at the centre so the ring reads even at small size.
    ctx.fillStyle = hovered ? PALETTE.amberBright : 'rgba(255, 210, 122, 0.9)';
    ctx.beginPath();
    ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
    ctx.fill();
    // One label pill; the verb rides inside it when hovered, never on its
    // own line. 'Look' targets are small objects, so their pill never sits
    // centred over the thing itself: a leader line runs from the ring out
    // to a pill offset into blank space (the photograph's pill drops below
    // it, where the cottage wall is empty).
    const label = hovered ? `${h.label} · ${cursorForHotspot(h).label}` : h.label;
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    let lx;
    let ly;
    let leader = null;
    if (h.kind === 'look' && h.id === 'photograph') {
      lx = Math.max(8, Math.min(1280 - w - 8, h.x - w / 2));
      ly = h.y + h.r + 10;
      leader = [h.x, h.y + ringR, h.x, ly];
    } else if (h.kind === 'look') {
      lx = Math.max(8, Math.min(1280 - w - 8, h.x + h.r + 14));
      ly = Math.max(8, h.y - h.r - 40);
      leader = [h.x + ringR * 0.7, h.y - ringR * 0.7, lx, ly + 24];
    } else {
      lx = Math.max(8, Math.min(1280 - w - 8, h.x - w / 2));
      ly = Math.max(8, h.y - h.r - 30);
    }
    if (leader) {
      ctx.strokeStyle = 'rgba(255, 210, 122, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(leader[0], leader[1]);
      ctx.lineTo(leader[2], leader[3]);
      ctx.stroke();
    }
    ctx.fillStyle = hovered ? 'rgba(255, 210, 122, 0.95)' : 'rgba(20, 28, 38, 0.88)';
    rr(ctx, lx, ly, w, 24, 12);
    ctx.fill();
    text(ctx, label, lx + w / 2, ly + 13, 'bold 14px Georgia, serif', hovered ? PALETTE.ink : PALETTE.cream, 'center');
  }
}

// True when the loose object behind a 'take' hotspot is already in the bag.
function takenAlready(game, hotspotId) {
  const inv = game.inventory;
  if (hotspotId === 'kettle') return inv.includes('kettle') || inv.includes('hotKettle') || inv.includes('tea');
  if (hotspotId === 'rag') return inv.includes('rag');
  return false;
}

function countWrapLines(ctx, str, maxW, font) {
  ctx.font = font;
  const words = str.split(' ');
  let line = '';
  let lines = 1;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines++;
      line = word;
    } else {
      line = test;
    }
  }
  return lines;
}

function drawDialogue(ctx, game) {
  const d = game.dialogue;
  const top = GAME.dialogueTop;
  // The box shrinks to its lines: a single line is ~66px tall, not 96px
  // of mostly empty panel.
  const bodyText = d ? d.text : '(Click a glowing circle to look, talk, or use it. Walk with a click.)';
  const lines = countWrapLines(ctx, bodyText, 1200, '17px Georgia, serif');
  const boxH = 66 + (lines - 1) * 21;
  ctx.fillStyle = 'rgba(20, 28, 38, 0.92)';
  rr(ctx, 16, top, 1248, boxH, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  rr(ctx, 16, top, 1248, boxH, 12);
  ctx.stroke();
  if (d) {
    text(ctx, d.speaker + ':', 40, top + 24, 'bold 17px Georgia, serif', PALETTE.amberBright);
    wrapText(ctx, d.text, 40, top + 52, 1200, 21, '17px Georgia, serif', PALETTE.cream);
  } else {
    text(ctx, 'Mara', 40, top + 24, 'bold 17px Georgia, serif', PALETTE.amberBright);
    text(ctx, bodyText, 40, top + 52, '17px Georgia, serif', 'rgba(247, 234, 208, 0.75)');
  }
  // "Item armed" lives on the dialogue's speaker row, right-aligned, so it
  // never crowds the last satchel slot.
  if (game.selectedItem) {
    text(ctx, 'Item armed — click a hotspot to use it.', 1240, top + 24, 'bold 14px Georgia, serif', PALETTE.amberBright, 'right');
  }
  // Dialogue choices sit in their own band, above the box, never overlapping
  // it — anchored to the left, so they never cover Mara or Elias, who stand
  // mid-scene on the cliff when a talk menu is open.
  if (game.choices.length > 0) {
    let y = top - 8 - game.choices.length * 36;
    game.choices.forEach((c, i) => {
      ctx.font = 'bold 16px Georgia, serif';
      const w = Math.min(480, ctx.measureText(c.label).width + 30);
      const x = 16;
      const hovered = game.hoverChoice === i;
      ctx.fillStyle = hovered ? 'rgba(255, 210, 122, 0.95)' : 'rgba(247, 234, 208, 0.95)';
      rr(ctx, x, y, w, 30, 15);
      ctx.fill();
      text(ctx, c.label, x + w / 2, y + 16, 'bold 16px Georgia, serif', PALETTE.ink, 'center');
      c._rect = { x, y, w, h: 30 };
      y += 36;
    });
  }
}

function wrapText(ctx, str, x, y, maxW, lineH, font, color) {
  ctx.font = font;
  const words = str.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      text(ctx, line, x, yy, font, color);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  if (line) text(ctx, line, x, yy, font, color);
}

function drawInventory(ctx, game) {
  const top = GAME.inventoryTop;
  ctx.fillStyle = '#4a3220';
  rr(ctx, 8, top, 1264, 80, 10);
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  rr(ctx, 8, top, 1264, 80, 10);
  ctx.fill();
  text(ctx, 'Satchel', 28, top + 40, 'bold 16px Georgia, serif', PALETTE.cream);
  // Slot pitch shrinks only when the strip is full: pitch is 150 up to
  // seven items (the staged screenshots), 144 at eight, so the last slot
  // still ends inside the bar (1272). Keep in sync with controls.js and
  // main.js — all three compute the same pitch from the same formula.
  const n = game.inventory.length;
  const slotW = n > 0 ? Math.min(150, Math.floor((1272 - 120) / n)) : 150;
  let x = 120;
  game.inventory.forEach((id, i) => {
    const item = ITEMS[id];
    const selected = game.selectedItem === id;
    const hovered = game.hoverItem === i;
    ctx.fillStyle = selected ? 'rgba(255, 210, 122, 0.35)' : hovered ? 'rgba(255, 255, 255, 0.14)' : 'rgba(20, 28, 38, 0.45)';
    rr(ctx, x, top + 10, slotW - 10, 60, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.amberBright;
      ctx.lineWidth = 3;
      rr(ctx, x, top + 10, slotW - 10, 60, 8);
      ctx.stroke();
    }
    text(ctx, item.glyph, x + 24, top + 40, '22px Georgia, serif', item.color, 'center');
    text(ctx, item.name, x + 42, top + 40, 'bold 14px Georgia, serif', PALETTE.cream);
    x += slotW;
  });
  if (game.inventory.length === 0) {
    text(ctx, 'Satchel empty.', 1264 - 16, top + 40, '14px Georgia, serif', 'rgba(247, 234, 208, 0.7)', 'right');
  }
}

function drawCursor(ctx, game) {
  if (!game.mouseInside || game.screen !== 'play') return;
  const x = game.mouseX;
  const y = game.mouseY;
  const scene = sceneOf(game);
  const hotspot = game.hover ? scene.hotspots.find((h) => h.id === game.hover) : null;
  const verb = cursorForHotspot(hotspot);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.amberBright;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 18);
  ctx.lineTo(5, 13);
  ctx.lineTo(10, 20);
  ctx.lineTo(13, 18);
  ctx.lineTo(8, 11);
  ctx.lineTo(14, 11);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(verb.label).width + 16;
  ctx.fillStyle = 'rgba(20, 28, 38, 0.9)';
  rr(ctx, 16, -8, w, 22, 11);
  ctx.fill();
  text(ctx, verb.label, 16 + w / 2, 4, 'bold 14px Georgia, serif', PALETTE.cream, 'center');
  ctx.restore();
}

// ---- title / win screens (background HUD frozen behind the overlay) ----

function drawTitle(ctx, game) {
  drawCliff(ctx, { ...game, memory: { ...game.memory, beamLit: true }, beamSweep: 0.4 }, mulberry32(7));
  ctx.fillStyle = 'rgba(10, 16, 24, 0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  text(ctx, 'THE LIGHT THAT', 640, 180, 'bold 44px Georgia, serif', PALETTE.cream, 'center', '#1c2430');
  text(ctx, 'FORGOT THE SEA', 640, 232, 'bold 44px Georgia, serif', PALETTE.amberBright, 'center', '#1c2430');
  text(ctx, 'A point and click game in one stormy night', 640, 290, 'italic 20px Georgia, serif', PALETTE.cream, 'center');
  text(ctx, 'Mara must relight the lighthouse before the ship hits the rocks.', 640, 322, '18px Georgia, serif', 'rgba(247, 234, 208, 0.85)', 'center');
  const pulse = 0.6 + 0.4 * Math.sin(game.time * 3);
  ctx.globalAlpha = pulse;
  text(ctx, '— Click to begin —', 640, 420, 'bold 24px Georgia, serif', PALETTE.amberBright, 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'Click to walk and use · Click an item, then a hotspot, to use it · H for help · M to mute', 640, 470, '16px Georgia, serif', 'rgba(247, 234, 208, 0.8)', 'center');
  drawMara(ctx, 640, 620, 1, false, game.time, 1.4);
}

function drawWin(ctx, game) {
  // Dawn breaks: warm gold sky, the beam still on, the ship turning away.
  const sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, '#f7c873');
  sky.addColorStop(0.55, '#e89b5a');
  sky.addColorStop(1, '#7a5a6a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 520);
  // The sun sits low and right, clear of the beam's sweep: a radial disc,
  // bright at the centre, orange-red at the rim, with a faint outer halo.
  const sunGrad = ctx.createRadialGradient(1080, 310, 4, 1080, 310, 48);
  sunGrad.addColorStop(0, '#ffe9a8');
  sunGrad.addColorStop(0.6, '#ffb347');
  sunGrad.addColorStop(1, '#e8763a');
  ctx.fillStyle = 'rgba(255, 179, 71, 0.18)';
  ctx.beginPath();
  ctx.arc(1080, 310, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(1080, 310, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c5a6e';
  ctx.fillRect(0, 380, 1280, 140);
  ctx.fillStyle = '#f7ead0';
  ctx.fillRect(0, 380, 1280, 4);
  // A broken gold path on the water straight below the sun.
  ctx.strokeStyle = 'rgba(255, 210, 122, 0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const gy = 392 + i * 15;
    const gw = 22 + ((i * 37) % 30);
    ctx.beginPath();
    ctx.moveTo(1080 - gw / 2, gy);
    ctx.lineTo(1080 + gw / 2, gy);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  // The tower, beam still sweeping, roof and bands in place.
  ctx.fillStyle = PALETTE.tower;
  ctx.beginPath();
  ctx.moveTo(280, 470);
  ctx.lineTo(310, 140);
  ctx.lineTo(390, 140);
  ctx.lineTo(420, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.roof;
  ctx.fillRect(296, 250, 108, 22);
  ctx.fillRect(288, 360, 124, 22);
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillRect(312, 96, 76, 44);
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(312, 96);
  ctx.lineTo(300, 78);
  ctx.lineTo(400, 78);
  ctx.lineTo(388, 96);
  ctx.closePath();
  ctx.fill();
  // Cliff rock under Mara and Elias: they stand on stone, not on the sea.
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(0, 460);
  ctx.quadraticCurveTo(400, 440, 760, 470);
  ctx.lineTo(1280, 450);
  ctx.lineTo(1280, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(0, 490);
  ctx.quadraticCurveTo(500, 470, 900, 495);
  ctx.lineTo(1280, 490);
  ctx.lineTo(1280, 520);
  ctx.closePath();
  ctx.fill();
  // The ship, turning away from the rocks, small and safe — with the arc
  // of her wake trailing behind her stern as proof of the turn.
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(860, 400, 120, 18);
  ctx.fillRect(910, 360, 8, 44);
  ctx.fillStyle = '#f7ead0';
  ctx.beginPath();
  ctx.moveTo(918, 362);
  ctx.lineTo(918, 398);
  ctx.lineTo(956, 398);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(247, 234, 208, 0.55)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(858, 416);
  ctx.quadraticCurveTo(815, 424, 782, 440);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(856, 424);
  ctx.quadraticCurveTo(820, 436, 795, 452);
  ctx.stroke();
  ctx.fillStyle = 'rgba(247, 234, 208, 0.7)';
  ctx.beginPath();
  ctx.arc(800, 434, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(776, 446, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = 'butt';
  // The beam, sweeping from the lamp room.
  const ang = Math.sin(game.beamSweep) * 0.1;
  ctx.save();
  ctx.translate(350, 118);
  ctx.rotate(ang);
  const beam = ctx.createLinearGradient(0, 0, 900, 0);
  beam.addColorStop(0, 'rgba(255, 220, 140, 0.7)');
  beam.addColorStop(1, 'rgba(255, 220, 140, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(900, -70);
  ctx.lineTo(900, 70);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  drawElias(ctx, 620, 470, game.time, 1.25);
  drawMara(ctx, 520, 470, 1, false, game.time, 1.3);
  // Win panel: one consistent story, numbers that agree with the game.
  ctx.fillStyle = 'rgba(20, 28, 38, 0.92)';
  rr(ctx, 190, 530, 900, 160, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  rr(ctx, 190, 530, 900, 160, 14);
  ctx.stroke();
  text(ctx, WIN_TEXT, 640, 566, 'bold 26px Georgia, serif', PALETTE.amberBright, 'center');
  const minutes = Math.floor(game.playSeconds / 60);
  const seconds = Math.floor(game.playSeconds % 60);
  const timeStr = `${minutes}:${String(seconds).padStart(2, '0')}`;
  const memoryLine = game.memory.photoRead
    ? 'Elias touches the photograph. “Ada would have liked you, lass.”'
    : game.memory.teaGiven
      ? 'Elias pours two cups of tea, and watches the beam sweep the sea.'
      : 'Dawn breaks over the sea. The ship turns away from the rocks.';
  text(ctx, memoryLine, 640, 602, 'italic 17px Georgia, serif', PALETTE.cream, 'center');
  const bits = [`Time ${timeStr}`, game.memory.teaGiven ? 'Tea shared' : 'No tea shared', game.memory.photoRead ? 'Photograph seen' : 'Photograph unseen', game.memory.lied ? (game.memory.apologised ? 'Lie forgiven' : 'Lie unforgiven') : 'No lie told'];
  text(ctx, bits.join('  ·  '), 640, 640, '15px Georgia, serif', 'rgba(247, 234, 208, 0.8)', 'center');
  text(ctx, 'Press R to play again', 640, 668, '15px Georgia, serif', 'rgba(247, 234, 208, 0.7)', 'center');
}

function drawHelp(ctx, game) {
  ctx.fillStyle = 'rgba(10, 16, 24, 0.82)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = 'rgba(20, 28, 38, 0.95)';
  rr(ctx, 290, 130, 700, 440, 14);
  ctx.fill();
  text(ctx, 'How to play', 640, 180, 'bold 28px Georgia, serif', PALETTE.amberBright, 'center');
  const lines = [
    'Click a glowing circle to walk there and use it.',
    'Click an item in your satchel, then a hotspot, to use the item there.',
    'Talk to Elias — he remembers what you do, and his hints change.',
    'The logbook holds the ship’s bearing. The lamp needs clean glass,',
    'oil, a trimmed wick, a free gear, and a wound clockwork.',
    '',
    'Mouse: walk / look / talk / use · Tab: next hotspot · Enter/Space: use it · 1/2/3: answer',
    'Esc: close choices · H: help · M: mute · R: restart (win screen)',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, 640, 226 + i * 34, i >= 6 ? 'bold 16px Georgia, serif' : '17px Georgia, serif', PALETTE.cream, 'center');
  });
  text(ctx, 'Click anywhere to go back', 640, 520, '16px Georgia, serif', 'rgba(247, 234, 208, 0.75)', 'center');
}

export function render(ctx, game, rng) {
  ctx.clearRect(0, 0, GAME.width, GAME.height);
  if (game.screen === 'title') {
    drawTitle(ctx, game);
    return;
  }
  if (game.screen === 'win') {
    drawWin(ctx, game);
    return;
  }
  // Play (and help overlay, frozen behind it).
  if (game.scene === 'cliff') drawCliff(ctx, game, rng);
  else if (game.scene === 'cottage') drawCottage(ctx, game, rng);
  else drawLampRoom(ctx, game, rng);
  const p = game.player;
  drawMara(ctx, p.x, p.y, p.facing, p.walking, game.time);
  drawObjective(ctx, game);
  drawHotspots(ctx, game);
  drawDialogue(ctx, game);
  drawInventory(ctx, game);
  drawCursor(ctx, game);
  if (game.screen === 'help') drawHelp(ctx, game);
}
