// scene-moonlit-greenhouse.js — Scene 2, "Moonlit Greenhouse" (Warming Up, 9 differences).
// Inside a glass conservatory at night: a potting bench of curious plants, a glowing
// terrarium, a frog, and the moon through the arches. `alt(id)` picks the altered detail.

import {
  TAU,
  circle,
  createRandom,
  drawFlower,
  drawGrain,
  drawVignette,
  ellipse,
  fillRect,
  fillRoundRect,
  glow,
  glowEllipse,
  lerp,
  line,
  linear,
  polygon,
  radial,
  roundRectPath,
  withAlpha,
} from './toolkit.js';

export const moonlitGreenhouse = {
  id: 'moonlit-greenhouse',
  index: 1,
  title: 'Moonlit Greenhouse',
  blurb: 'A glasshouse after midnight',
  difficulty: 'Warming Up',
  timeLimit: 105,
  seed: 23,
  diffs: [
    { id: 'moon-full', x: 505, y: 104, r: 38 },
    { id: 'basket-bow-gold', x: 128, y: 94, r: 28 },
    { id: 'moth-missing', x: 284, y: 162, r: 30 },
    { id: 'cactus-bloom', x: 208, y: 256, r: 28 },
    { id: 'terrarium-extra', x: 326, y: 342, r: 22 },
    { id: 'frog-missing', x: 380, y: 346, r: 26 },
    { id: 'can-spout-right', x: 452, y: 340, r: 36 },
    { id: 'snail-missing', x: 166, y: 356, r: 24 },
    { id: 'blossom-extra', x: 546, y: 464, r: 28 },
  ],
  paint(ctx, alt, t = 0) {
    paintWalls(ctx, alt);
    paintWindows(ctx, alt, t);
    paintFloor(ctx, t);
    paintBench(ctx, alt, t);
    paintFloorDecor(ctx, t);
    paintForeground(ctx, alt, t);
    paintHanging(ctx, alt, t);
    drawGrain(ctx, 0, 0, 606, 548, 0.055);
    drawVignette(ctx, 0, 0, 606, 548, '#03121c', 0.34);
  },
};

const ARCHES = [
  { cx: 112, w: 142, top: 30, spring: 101, bottom: 318 },
  { cx: 303, w: 142, top: 30, spring: 101, bottom: 318 },
  { cx: 494, w: 142, top: 30, spring: 101, bottom: 318 },
];

function archPath(ctx, cx, w, top, spring, bottom) {
  const r = w / 2;
  ctx.beginPath();
  ctx.moveTo(cx - r, bottom);
  ctx.lineTo(cx - r, spring);
  ctx.arc(cx, spring, r, Math.PI, 0);
  ctx.lineTo(cx + r, bottom);
  ctx.closePath();
  void top;
}

function glassFill(ctx) {
  return linear(ctx, 0, 24, 0, 318, [
    [0, '#081d38'],
    [0.45, '#0d3350'],
    [0.8, '#14535f'],
    [1, '#1c6c66'],
  ]);
}

// ---- walls and windows --------------------------------------------------------------

function paintWalls(ctx, alt) {
  fillRect(ctx, 0, 0, 606, 548, linear(ctx, 0, 0, 0, 360, [
    [0, '#07161f'],
    [0.6, '#0b222f'],
    [1, '#0a1c28'],
  ]));

  for (const arch of ARCHES) {
    // Stone surround
    ctx.save();
    archPath(ctx, arch.cx, arch.w + 18, arch.top, arch.spring, arch.bottom + 6);
    ctx.fillStyle = '#0e2a38';
    ctx.fill();
    ctx.restore();

    // Glass
    ctx.save();
    archPath(ctx, arch.cx, arch.w, arch.top, arch.spring, arch.bottom);
    ctx.fillStyle = glassFill(ctx);
    ctx.fill();
    ctx.clip();

    // Distant garden silhouettes at the bottom of each window
    ctx.fillStyle = '#081c2b';
    ctx.beginPath();
    ctx.moveTo(arch.cx - 80, 320);
    for (let i = -4; i <= 4; i++) {
      const bx = arch.cx + i * 18;
      const bh = 36 + Math.sin(i * 2.3 + arch.cx) * 12;
      ctx.quadraticCurveTo(bx - 8, 320 - bh * 0.6, bx, 320 - bh);
      ctx.quadraticCurveTo(bx + 8, 320 - bh * 0.6, bx + 11, 320);
    }
    ctx.lineTo(arch.cx + 80, 320);
    ctx.closePath();
    ctx.fill();

    // Stars
    const rnd = createRandom(300 + arch.cx);
    for (let i = 0; i < 7; i++) {
      const sx = arch.cx - 58 + rnd() * 116;
      const sy = 52 + rnd() * 150;
      circle(ctx, sx, sy, 0.9 + rnd() * 0.9, withAlpha('#d8fff0', 0.3 + rnd() * 0.4));
    }
    ctx.restore();
  }

  // The moon in the right arch: full on the left, crescent on the right.
  const mx = 505;
  const my = 104;
  glow(ctx, mx, my, 58, '#d8f6d8', 0.28);
  circle(ctx, mx, my, 24, radial(ctx, mx - 8, my - 8, 3, mx, my, 25, [
    [0, '#fbfff2'],
    [0.7, '#e3f3d2'],
    [1, '#bcd8b8'],
  ]));
  if (!alt('moon-full')) {
    circle(ctx, mx + 9, my - 6, 20, glassFill(ctx));
  } else {
    circle(ctx, mx - 8, my - 5, 4.5, withAlpha('#b8d2b4', 0.6));
    circle(ctx, mx + 5, my + 8, 6, withAlpha('#b8d2b4', 0.45));
    circle(ctx, mx - 2, my + 12, 3, withAlpha('#b8d2b4', 0.5));
  }

  // Mullions, then iron frames on each window.
  for (const arch of ARCHES) {
    ctx.save();
    archPath(ctx, arch.cx, arch.w, arch.top, arch.spring, arch.bottom);
    ctx.clip();
    ctx.strokeStyle = withAlpha('#041018', 0.85);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(arch.cx, arch.top);
    ctx.lineTo(arch.cx, arch.bottom);
    for (const my of [150, 214, 274]) {
      ctx.moveTo(arch.cx - 72, my);
      ctx.lineTo(arch.cx + 72, my);
    }
    ctx.stroke();
    // Arch ribs
    ctx.lineWidth = 3;
    for (const ang of [-Math.PI * 0.75, -Math.PI * 0.25]) {
      ctx.beginPath();
      ctx.moveTo(arch.cx + Math.cos(ang) * 40, arch.spring + Math.sin(ang) * 40);
      ctx.lineTo(arch.cx + Math.cos(ang) * 72, arch.spring + Math.sin(ang) * 72);
      ctx.stroke();
    }
    ctx.restore();
    // Frame outline
    ctx.save();
    archPath(ctx, arch.cx, arch.w, arch.top, arch.spring, arch.bottom);
    ctx.strokeStyle = '#04121b';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = withAlpha('#3f8a8c', 0.35);
    ctx.lineWidth = 1.5;
    archPath(ctx, arch.cx, arch.w - 6, arch.top, arch.spring, arch.bottom - 2);
    ctx.stroke();
    ctx.restore();
  }

  // Slender pilasters between the arches
  for (const px of [206, 400, 18, 588]) {
    fillRect(ctx, px - 9, 16, 18, 318, '#0a2130');
    fillRect(ctx, px - 9, 16, 4, 318, withAlpha('#2e6a72', 0.5));
    fillRoundRect(ctx, px - 13, 322, 26, 12, 3, '#0c2735', withAlpha('#3f8a8c', 0.3), 1.5);
    fillRoundRect(ctx, px - 13, 22, 26, 10, 3, '#0c2735', withAlpha('#3f8a8c', 0.25), 1.5);
  }
  // Ceiling beam and floor cornice
  fillRect(ctx, 0, 0, 606, 22, '#071620');
  fillRect(ctx, 0, 22, 606, 3, withAlpha('#3f8a8c', 0.35));
  fillRect(ctx, 0, 326, 606, 8, '#0d2836');
  fillRect(ctx, 0, 334, 606, 2, withAlpha('#4a9c98', 0.3));

  // Hanging ceiling hooks
  for (const hx of [128, 420]) {
    circle(ctx, hx, 26, 4, '#0c2533', '#2e6a72', 1.5);
  }
}

function paintWindows(ctx, alt, t) {
  // The luna moth resting on the centre window; missing on the right.
  if (!alt('moth-missing')) drawMoth(ctx, 284, 162, t);
}

function drawMoth(ctx, x, y, t) {
  const flap = 0.96 + 0.04 * Math.sin(t * 2.4);
  glow(ctx, x, y, 34, '#b8ffe0', 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, flap);
  // Upper wings
  polygon(ctx, [[0, -2], [-25, -19], [-19, 3], [-5, 9]], '#d6fbe8');
  polygon(ctx, [[0, -2], [25, -19], [19, 3], [5, 9]], '#d6fbe8');
  // Lower wings with little tails
  polygon(ctx, [[-3, 4], [-17, 16], [-9, 27], [-3, 19], [0, 8]], '#a8efd2');
  polygon(ctx, [[3, 4], [17, 16], [9, 27], [3, 19], [0, 8]], '#a8efd2');
  // Wing spots
  circle(ctx, -14, -7, 4, withAlpha('#3f9a8c', 0.75));
  circle(ctx, 14, -7, 4, withAlpha('#3f9a8c', 0.75));
  circle(ctx, -7, 15, 2.6, withAlpha('#3f9a8c', 0.7));
  circle(ctx, 7, 15, 2.6, withAlpha('#3f9a8c', 0.7));
  // Body and antennae
  ellipse(ctx, 0, 4, 2.6, 12, 0, '#f4fff7');
  ctx.strokeStyle = '#d6fbe8';
  ctx.lineWidth = 1.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-1, -6);
  ctx.quadraticCurveTo(-7, -15, -12, -13);
  ctx.moveTo(1, -6);
  ctx.quadraticCurveTo(7, -15, 12, -13);
  ctx.stroke();
  ctx.restore();
}

// ---- floor and light ----------------------------------------------------------------

function paintFloor(ctx, t) {
  fillRect(ctx, 0, 336, 606, 212, linear(ctx, 0, 336, 0, 548, [
    [0, '#12323d'],
    [0.5, '#0d2634'],
    [1, '#071823'],
  ]));

  // Perspective tile lines
  ctx.save();
  ctx.strokeStyle = withAlpha('#4a9c98', 0.16);
  ctx.lineWidth = 1.5;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath();
    ctx.moveTo(303 + i * 26, 336);
    ctx.lineTo(303 + i * 92, 548);
    ctx.stroke();
  }
  for (const fy of [366, 404, 452, 508]) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(606, fy);
    ctx.stroke();
  }
  ctx.restore();

  // Moonbeams drifting down from the centre and right arches.
  const beam = (topL, topR, botL, botR, alpha) => {
    const sway = Math.sin(t * 0.5) * 4;
    polygon(ctx, [[topL, 60], [topR, 60], [botR + sway, 520], [botL + sway, 520]], linear(ctx, 0, 60, 0, 520, [
      [0, withAlpha('#b8ffe6', alpha)],
      [1, withAlpha('#b8ffe6', 0)],
    ]));
  };
  beam(262, 342, 330, 468, 0.09);
  beam(452, 532, 500, 604, 0.08);

  // Pools of moonlight on the floor
  glowEllipse(ctx, 398, 486, 96, 26, '#a8ffe0', 0.1);
  glowEllipse(ctx, 548, 470, 52, 16, '#a8ffe0', 0.1);
}

// ---- bench and everything on it ------------------------------------------------------

function paintBench(ctx, alt, t) {
  // Under-bench shadow
  fillRect(ctx, 30, 384, 550, 72, withAlpha('#03101a', 0.55));

  // Legs
  for (const lx of [52, 240, 368, 552]) {
    fillRoundRect(ctx, lx - 6, 382, 12, 74, 3, '#2e1a2c');
    fillRect(ctx, lx - 6, 382, 3, 74, withAlpha('#c97a8a', 0.25));
    fillRoundRect(ctx, lx - 9, 450, 18, 8, 2, '#241426');
  }
  // Stretcher beam
  fillRect(ctx, 52, 420, 506, 8, '#2a1729');

  // Front panel and top surface
  fillRect(ctx, 28, 368, 552, 16, '#38202f');
  polygon(ctx, [[28, 356], [580, 356], [580, 370], [28, 370]], linear(ctx, 0, 356, 0, 370, [
    [0, '#8a5760'],
    [0.5, '#744852'],
    [1, '#5a3542'],
  ]));
  fillRect(ctx, 28, 356, 552, 2.5, withAlpha('#e8b8a0', 0.45));
  // Little drawer knobs on the front panel
  for (const kx of [110, 300, 490]) {
    fillRoundRect(ctx, kx - 26, 371, 52, 10, 3, '#2e1a2c', withAlpha('#c97a8a', 0.25), 1);
    circle(ctx, kx, 376, 2.6, '#ffc94d');
  }

  drawSnail(ctx, alt);
  drawMonstera(ctx, t);
  drawSmallPot(ctx, 134, 364, 22, 16, '#a85a4a');
  drawCactus(ctx, alt, t);
  drawCloche(ctx, alt, t);
  drawFrog(ctx, alt);
  drawWateringCan(ctx, alt);
  drawTinyPots(ctx);
}

function drawSnail(ctx, alt) {
  if (alt('snail-missing')) return;
  // Slime trail
  line(ctx, 150, 366, 176, 364, withAlpha('#d8fff0', 0.3), 2.5);
  // Body
  ellipse(ctx, 166, 364, 11, 4, -0.05, '#d8e0b0');
  ellipse(ctx, 174, 361, 3.6, 3, 0, '#e8ecbe');
  line(ctx, 174, 356, 177, 350, '#d8e0b0', 1.4);
  line(ctx, 176, 356, 180, 351, '#d8e0b0', 1.4);
  circle(ctx, 177, 350, 1.1, '#1a2a30');
  circle(ctx, 180, 351, 1.1, '#1a2a30');
  // Shell with spiral
  circle(ctx, 163, 356, 9, radial(ctx, 160, 353, 1, 163, 356, 10, [
    [0, '#ffe2a0'],
    [1, '#e08a5a'],
  ]), '#8a4a3a', 1.4);
  ctx.save();
  ctx.strokeStyle = '#8a4a3a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let a = 0; a < TAU * 1.35; a += 0.2) {
    const r = 1 + a * 1.1;
    const px = 163 + Math.cos(a) * r;
    const py = 356 + Math.sin(a) * r;
    if (a === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function drawLeaf(ctx, x, y, len, wid, rot, fill, vein) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = vein;
  ctx.lineWidth = Math.max(1, wid * 0.09);
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len * 0.88, 0);
  ctx.stroke();
  ctx.restore();
}

function drawMonstera(ctx, t) {
  // Pot
  fillRoundRect(ctx, 52, 332, 52, 12, 4, '#c06a52');
  polygon(ctx, [[56, 344], [100, 344], [94, 368], [62, 368]], linear(ctx, 0, 344, 0, 368, [
    [0, '#b9624c'],
    [1, '#7f3f38'],
  ]));
  fillRect(ctx, 56, 344, 44, 3, withAlpha('#ffd0a0', 0.35));

  // Stems and big leaves
  const sway = Math.sin(t * 0.9) * 1.5;
  const leaves = [
    { x: 78, y: 330, len: 58, wid: 30, rot: -2.35 + sway * 0.01, c: '#1f7458' },
    { x: 78, y: 322, len: 60, wid: 30, rot: -1.45 + sway * 0.008, c: '#27886a' },
    { x: 80, y: 318, len: 54, wid: 27, rot: -0.65 + sway * 0.01, c: '#1f7458' },
    { x: 64, y: 320, len: 48, wid: 24, rot: -2.85 + sway * 0.012, c: '#2a9272' },
    { x: 92, y: 326, len: 46, wid: 22, rot: -0.18 + sway * 0.012, c: '#2a9272' },
  ];
  for (const l of leaves) {
    drawLeaf(ctx, l.x, l.y, l.len, l.wid, l.rot, l.c, withAlpha('#8ee0b0', 0.55));
    // A split notch or two so it reads as a monstera
    ctx.save();
    ctx.translate(l.x, l.y);
    ctx.rotate(l.rot);
    ctx.fillStyle = '#0d2430';
    ellipse(ctx, l.len * 0.52, -l.wid * 0.62, l.len * 0.13, l.wid * 0.2, 0.5, '#0d2430');
    ellipse(ctx, l.len * 0.68, l.wid * 0.6, l.len * 0.12, l.wid * 0.2, -0.5, '#0d2430');
    ctx.restore();
  }
}

function drawSmallPot(ctx, x, baseY, w, h, color) {
  fillRoundRect(ctx, x - w / 2, baseY - h - 4, w, 5, 2, withAlpha(color, 1));
  polygon(ctx, [[x - w / 2 + 2, baseY - h], [x + w / 2 - 2, baseY - h], [x + w / 2 - 5, baseY], [x - w / 2 + 5, baseY]], color);
  drawLeaf(ctx, x, baseY - h - 3, 12, 5, -2.4, '#3fae7e', withAlpha('#b8ffd6', 0.5));
  drawLeaf(ctx, x, baseY - h - 3, 12, 5, -0.75, '#57c48f', withAlpha('#b8ffd6', 0.5));
  drawLeaf(ctx, x, baseY - h - 3, 14, 5.5, -1.55, '#2f9a6e', withAlpha('#b8ffd6', 0.5));
}

function drawCactus(ctx, alt, t) {
  // Pot
  fillRoundRect(ctx, 188, 334, 40, 9, 3, '#c06a52');
  polygon(ctx, [[191, 343], [225, 343], [219, 364], [197, 364]], linear(ctx, 0, 343, 0, 364, [
    [0, '#b9624c'],
    [1, '#7f3f38'],
  ]));
  // Arms
  const green = '#2f8f6c';
  const rib = '#1f6e52';
  fillRoundRect(ctx, 178, 282, 12, 40, 6, green);
  fillRoundRect(ctx, 226, 294, 12, 34, 6, green);
  fillRoundRect(ctx, 180, 310, 22, 12, 6, green);
  fillRoundRect(ctx, 216, 320, 22, 12, 6, green);
  // Main column
  fillRoundRect(ctx, 197, 262, 22, 80, 11, green);
  // Ribs
  for (const rx of [202, 208, 214]) {
    line(ctx, rx, 270, rx, 336, withAlpha(rib, 0.7), 1.6);
  }
  for (const rx of [184, 232]) {
    line(ctx, rx, rx === 184 ? 288 : 300, rx, rx === 184 ? 318 : 324, withAlpha(rib, 0.7), 1.4);
  }
  // Spines
  const rnd = createRandom(404);
  for (let i = 0; i < 22; i++) {
    const sx = 198 + rnd() * 20;
    const sy = 270 + rnd() * 62;
    circle(ctx, sx, sy, 1, withAlpha('#e8ffd8', 0.7));
  }
  // Bloom on top: present on the left, gone on the right.
  if (!alt('cactus-bloom')) {
    glow(ctx, 208, 254, 24, '#ff8fb1', 0.4);
    drawFlower(ctx, 208, 254, 11, 7, '#ff8fb1', '#ffd166', 0.25, withAlpha('#d85a82', 0.55));
    drawFlower(ctx, 208, 254, 5.5, 5, '#ffd0de', '#ffc94d', 0.6);
  } else {
    ellipse(ctx, 208, 262, 5, 4, 0, '#3aa47c');
    circle(ctx, 203, 258, 1.2, '#e8ffd8');
    circle(ctx, 213, 258, 1.2, '#e8ffd8');
  }
}

function drawCloche(ctx, alt, t) {
  // Wooden base
  fillRoundRect(ctx, 270, 352, 72, 12, 4, '#6b4250');
  fillRect(ctx, 272, 352, 68, 2.5, withAlpha('#e8b8a0', 0.4));
  fillRect(ctx, 280, 364, 8, 4, '#3a2430');
  fillRect(ctx, 324, 364, 8, 4, '#3a2430');
  // Soil and moss inside
  ellipse(ctx, 306, 352, 28, 6, 0, '#2a1e2a');
  ellipse(ctx, 300, 350, 14, 4, 0, '#2f5a44');

  // Glowing mushrooms
  const capGlow = (x, y, r, color, glowColor) => {
    glow(ctx, x, y, r * 3, glowColor, 0.4);
    fillRoundRect(ctx, x - r * 0.26, y - 2, r * 0.52, r * 1.55, r * 0.2, '#e8f0d8');
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    circle(ctx, x - r * 0.3, y - r * 0.42, r * 0.17, withAlpha('#ffffff', 0.7));
    circle(ctx, x + r * 0.32, y - r * 0.35, r * 0.13, withAlpha('#ffffff', 0.6));
  };
  capGlow(296, 334, 10, '#7fe6d8', '#5fe3b4');
  capGlow(316, 340, 6.5, '#a8d8ff', '#6fd6ff');
  if (alt('terrarium-extra')) capGlow(327, 343, 5.5, '#c8a8ff', '#a586ff');

  // Glass dome
  ctx.save();
  ctx.beginPath();
  ctx.arc(306, 352, 34, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, 272, 320, 340, 352, [
    [0, withAlpha('#d8fff4', 0.26)],
    [0.5, withAlpha('#b8f0e8', 0.08)],
    [1, withAlpha('#d8fff4', 0.16)],
  ]);
  ctx.fill();
  ctx.strokeStyle = withAlpha('#b8f0e8', 0.75);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#ffffff', 0.55);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(306, 352, 27, Math.PI * 1.12, Math.PI * 1.42);
  ctx.stroke();
  ctx.restore();
  // Knob
  circle(ctx, 306, 316, 4, '#d8b070', '#8a6a3a', 1.2);
}

function drawFrog(ctx, alt) {
  if (alt('frog-missing')) return;
  const green = '#6fd66b';
  const dark = '#3f9a52';
  // Shadow
  ellipse(ctx, 380, 357, 15, 3.5, 0, withAlpha('#03101a', 0.4));
  // Back legs
  ellipse(ctx, 369, 352, 8, 6, -0.3, dark);
  ellipse(ctx, 391, 352, 8, 6, 0.3, dark);
  // Body
  ellipse(ctx, 380, 346, 14, 11, 0, radial(ctx, 376, 341, 2, 380, 346, 15, [
    [0, '#9aee8a'],
    [0.6, green],
    [1, dark],
  ]));
  // Belly
  ellipse(ctx, 380, 350, 8, 5.5, 0, '#f2f4c8');
  // Front feet
  ellipse(ctx, 372, 354, 5, 2.6, 0.2, green);
  ellipse(ctx, 388, 354, 5, 2.6, -0.2, green);
  // Eyes
  circle(ctx, 374, 336, 4.6, green);
  circle(ctx, 386, 336, 4.6, green);
  circle(ctx, 374.5, 336, 2.3, '#fff8d8');
  circle(ctx, 385.5, 336, 2.3, '#fff8d8');
  circle(ctx, 375, 336.4, 1.2, '#14202a');
  circle(ctx, 385, 336.4, 1.2, '#14202a');
  // Smile and cheek dots
  ctx.save();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 1.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(380, 343, 6, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.restore();
  circle(ctx, 366, 344, 1.4, withAlpha('#ff9dba', 0.7));
  circle(ctx, 394, 344, 1.4, withAlpha('#ff9dba', 0.7));
}

function drawWateringCan(ctx, alt) {
  const flip = !!alt('can-spout-right');
  const copper = '#d98568';
  const copperDark = '#a85a4a';
  const brass = '#ffc94d';
  const dir = flip ? 1 : -1;
  const bx = 452;

  // Spout and rose
  ctx.save();
  ctx.strokeStyle = copper;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx + dir * 16, 350);
  ctx.lineTo(bx + dir * 38, 329);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(bx + dir * 42, 326);
  ctx.rotate(dir * -0.75);
  ellipse(ctx, 0, 0, 7, 10, 0, brass);
  for (const dy of [-5, -1.5, 2, 5.5]) circle(ctx, 0, dy, 1, withAlpha('#7a4a2e', 0.7));
  ctx.restore();

  // Handle on the opposite side
  ctx.save();
  ctx.strokeStyle = copper;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - dir * 16, 331);
  ctx.quadraticCurveTo(bx - dir * 33, 332, bx - dir * 33, 344);
  ctx.quadraticCurveTo(bx - dir * 33, 354, bx - dir * 16, 354);
  ctx.stroke();
  ctx.restore();

  // Body
  fillRoundRect(ctx, bx - 19, 324, 38, 40, 7, linear(ctx, bx - 19, 324, bx + 19, 364, [
    [0, '#eda07c'],
    [0.55, copper],
    [1, copperDark],
  ]));
  fillRoundRect(ctx, bx - 19, 324, 38, 8, 5, copperDark);
  fillRect(ctx, bx - 19, 344, 38, 3.5, brass);
  // Shine
  ctx.save();
  ctx.strokeStyle = withAlpha('#fff4dc', 0.5);
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 11, 336);
  ctx.lineTo(bx - 11, 350);
  ctx.stroke();
  ctx.restore();
  // Little leaf emblem
  ellipse(ctx, bx + 5, 356, 5, 3, -0.5, withAlpha('#3f8a6a', 0.85));
}

function drawTinyPots(ctx) {
  const pots = [
    { x: 514, color: '#b9624c', plant: '#5fe3b4' },
    { x: 536, color: '#c97a5a', plant: '#8ee0a0' },
    { x: 558, color: '#a85a4a', plant: '#6fd6ff' },
  ];
  for (const p of pots) {
    fillRoundRect(ctx, p.x - 10, 344, 20, 5, 2, p.color);
    polygon(ctx, [[p.x - 8, 349], [p.x + 8, 349], [p.x + 6, 364], [p.x - 6, 364]], p.color);
    // Little succulent
    drawLeaf(ctx, p.x, 344, 13, 4, -2.2, p.plant, withAlpha('#e8fff4', 0.4));
    drawLeaf(ctx, p.x, 344, 13, 4, -0.9, p.plant, withAlpha('#e8fff4', 0.4));
    drawLeaf(ctx, p.x, 344, 15, 4, -1.55, p.plant, withAlpha('#e8fff4', 0.4));
    drawLeaf(ctx, p.x, 344, 11, 3.5, -2.8, p.plant, withAlpha('#e8fff4', 0.4));
    drawLeaf(ctx, p.x, 344, 11, 3.5, -0.3, p.plant, withAlpha('#e8fff4', 0.4));
  }
}

// ---- floor decor: soil sack ---------------------------------------------------------

function paintFloorDecor(ctx, t) {
  // Burlap sack of soil, bottom centre
  ctx.save();
  ctx.translate(322, 492);
  ellipse(ctx, 0, 34, 42, 9, 0, withAlpha('#03101a', 0.5));
  ctx.beginPath();
  ctx.moveTo(-30, -26);
  ctx.quadraticCurveTo(-42, 4, -34, 32);
  ctx.quadraticCurveTo(0, 42, 34, 32);
  ctx.quadraticCurveTo(42, 4, 30, -26);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, -34, -26, 34, 38, [
    [0, '#d8b07c'],
    [0.6, '#b98a5c'],
    [1, '#8a6242'],
  ]);
  ctx.fill();
  // Folded top
  ctx.beginPath();
  ctx.moveTo(-32, -26);
  ctx.quadraticCurveTo(-20, -40, 0, -36);
  ctx.quadraticCurveTo(20, -40, 32, -26);
  ctx.quadraticCurveTo(0, -16, -32, -26);
  ctx.closePath();
  ctx.fillStyle = '#e6c490';
  ctx.fill();
  // Tie rope
  line(ctx, -27, -18, 27, -18, '#7a5436', 3.5);
  // Leaf stamp
  ellipse(ctx, 0, 8, 13, 8, -0.5, withAlpha('#2f7a5c', 0.75));
  line(ctx, -7, 14, 8, 1, withAlpha('#d8f0d0', 0.6), 1.6);
  ctx.restore();

  // Trowel resting against the sack
  ctx.save();
  ctx.translate(368, 506);
  ctx.rotate(-0.5);
  fillRoundRect(ctx, -3, -26, 6, 24, 3, '#c9855a');
  polygon(ctx, [[-9, -2], [9, -2], [6, 22], [0, 28], [-6, 22]], '#b8c4cc', withAlpha('#e8f4f8', 0.6), 1.5);
  ctx.restore();

  // Scattered pebbles and a stray leaf
  ellipse(ctx, 236, 522, 8, 4, 0.2, '#173846');
  ellipse(ctx, 254, 512, 5, 3, -0.3, '#1d4452');
  ellipse(ctx, 420, 524, 7, 3.5, 0.1, '#173846');
  drawLeaf(ctx, 258, 534, 16, 5, -0.3, '#2a7a62', withAlpha('#8ee0b0', 0.4));
  void t;
}

// ---- foreground plants --------------------------------------------------------------

function paintForeground(ctx, alt, t) {
  // Fern cluster, bottom left
  const fronds = [
    { x: 26, y: 552, cx: 44, cy: 470, ex: 78, ey: 414, w: 8, c: '#1c6354' },
    { x: 40, y: 552, cx: 84, cy: 480, ex: 146, ey: 448, w: 8, c: '#237a64' },
    { x: 14, y: 552, cx: 22, cy: 460, ex: 50, ey: 404, w: 7, c: '#2a8c70' },
    { x: 56, y: 552, cx: 110, cy: 510, ex: 176, ey: 498, w: 8, c: '#1c6354' },
    { x: 32, y: 552, cx: 58, cy: 500, ex: 112, ey: 466, w: 7, c: '#2a8c70' },
  ];
  const sway = Math.sin(t * 1.1) * 3;
  for (const f of fronds) {
    const ex = f.ex + sway * (f.ex / 170);
    const ey = f.ey;
    ctx.save();
    ctx.strokeStyle = f.c;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(f.x, f.y);
    ctx.quadraticCurveTo(f.cx, f.cy, ex, ey);
    ctx.stroke();
    // Leaflets along the frond
    const steps = 9;
    for (let i = 1; i <= steps; i++) {
      const k = i / steps;
      const px = (1 - k) ** 2 * f.x + 2 * (1 - k) * k * f.cx + k * k * ex;
      const py = (1 - k) ** 2 * f.y + 2 * (1 - k) * k * f.cy + k * k * ey;
      const size = lerp(f.w * 2.6, f.w * 1.2, k);
      drawLeaf(ctx, px, py, size, f.w * 0.62, -1.9 - k * 0.5, f.c, withAlpha('#a8f0c8', 0.25));
      drawLeaf(ctx, px, py, size, f.w * 0.62, 0.55 + k * 0.3, f.c, withAlpha('#a8f0c8', 0.25));
    }
    ctx.restore();
  }

  // Flowering bush, bottom right
  const bushLeaves = [
    [566, 544, 46, 20, -0.9, '#1c5e5c'],
    [590, 548, 44, 20, -1.5, '#237470'],
    [540, 536, 40, 17, -0.45, '#175252'],
    [578, 516, 36, 15, -1.1, '#2a8478'],
    [596, 524, 34, 14, -1.9, '#237470'],
    [552, 512, 30, 13, -0.7, '#1c5e5c'],
    [586, 494, 30, 13, -1.25, '#2a8478'],
    [560, 488, 26, 12, -0.5, '#237470'],
  ];
  for (const [x, y, len, wid, rot, c] of bushLeaves) {
    drawLeaf(ctx, x, y, len, wid, rot, c, withAlpha('#7fe0c0', 0.3));
  }
  // Coral blossoms: three always, a fourth only on the right.
  const blossoms = [[582, 478, 11], [556, 506, 10], [590, 528, 10]];
  if (alt('blossom-extra')) blossoms.push([544, 464, 12]);
  for (const [x, y, r] of blossoms) {
    glow(ctx, x, y, r * 2.6, '#ff8f7a', 0.28);
    drawFlower(ctx, x, y, r, 5, '#ff7c6b', '#ffd166', x * 0.07, withAlpha('#c94a4a', 0.5));
  }

  // Fireflies
  for (const [x, y, ph] of [[188, 236, 0.4], [356, 260, 2.2], [476, 238, 4.1], [254, 430, 1.3], [418, 452, 3.3]]) {
    glow(ctx, x, y, 10, '#d8ffe0', 0.22 + 0.14 * Math.sin(t * 2.1 + ph));
    circle(ctx, x, y, 1.6, withAlpha('#f4fff0', 0.85));
  }
}

// ---- hanging baskets ----------------------------------------------------------------

function paintHanging(ctx, alt, t) {
  drawBasket(ctx, 128, alt, t, true);
  drawBasket(ctx, 420, null, t, false);
}

function drawBasket(ctx, x, alt, t, isLeft) {
  const sway = Math.sin(t * 0.8 + x) * 2;
  const topY = 26;
  const bowlY = 96 + sway * 0.4;
  // Cords
  for (const dx of [-18, 18]) {
    line(ctx, x + dx * 0.4, topY, x + dx + sway * 0.5, bowlY - 8, '#6b4a52', 2);
  }
  line(ctx, x, topY, x + sway * 0.3, bowlY - 6, '#6b4a52', 2);

  // Trailing vines behind the bowl
  const vine = (sx, len, bend, color) => {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, bowlY + 2);
    ctx.quadraticCurveTo(sx + bend + sway * 0.6, bowlY + len * 0.5, sx + bend * 0.4 + sway, bowlY + len);
    ctx.stroke();
    for (let i = 1; i <= 4; i++) {
      const k = i / 4;
      const px = sx + bend * 0.35 * k + sway * k;
      const py = bowlY + 2 + len * k;
      drawLeaf(ctx, px, py, 12, 4.5, i % 2 === 0 ? 0.5 : 2.6, '#3fa878', withAlpha('#b8ffd6', 0.35));
    }
    ctx.restore();
  };
  vine(x - 14, 84, -10, '#2f8f6c');
  vine(x + 2, 104, 8, '#3fa878');
  vine(x + 14, 72, 16, '#2f8f6c');

  // Woven bowl
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - 24, bowlY - 6);
  ctx.quadraticCurveTo(x - 22, bowlY + 22, x, bowlY + 24);
  ctx.quadraticCurveTo(x + 22, bowlY + 22, x + 24, bowlY - 6);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, x - 24, bowlY, x + 24, bowlY + 22, [
    [0, '#a8704c'],
    [0.5, '#84543c'],
    [1, '#5e3a2e'],
  ]);
  ctx.fill();
  ctx.strokeStyle = withAlpha('#3a221e', 0.55);
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 23 + i * 2, bowlY + 2 + i * 6);
    ctx.quadraticCurveTo(x, bowlY + 7 + i * 6, x + 23 - i * 2, bowlY + 2 + i * 6);
    ctx.stroke();
  }
  ctx.restore();
  fillRoundRect(ctx, x - 26, bowlY - 10, 52, 8, 4, '#8f5e42');
  fillRoundRect(ctx, x - 26, bowlY - 10, 52, 2.5, 2, withAlpha('#ffd0a0', 0.35));

  // Little fern tuft poking out of the bowl
  for (const [rot, len, c] of [[-2.3, 22, '#3fa878'], [-1.55, 26, '#57c48f'], [-0.8, 22, '#3fa878'], [-2.9, 18, '#2f8f6c'], [-0.25, 18, '#2f8f6c']]) {
    drawLeaf(ctx, x, bowlY - 9, len, 5, rot, c, withAlpha('#c8ffdc', 0.4));
  }

  // Bow tied where the cords meet: coral on the left, gold on the right.
  const bowColor = isLeft ? (alt('basket-bow-gold') ? '#ffc94d' : '#ff6b5a') : '#ff8fb1';
  const bowDark = isLeft ? (alt('basket-bow-gold') ? '#d99a2e' : '#c94a45') : '#d8688e';
  const by = bowlY - 10;
  polygon(ctx, [[x, by], [x - 19, by - 10], [x - 21, by + 5]], bowColor, bowDark, 1.2);
  polygon(ctx, [[x, by], [x + 19, by - 10], [x + 21, by + 5]], bowColor, bowDark, 1.2);
  polygon(ctx, [[x - 2, by + 3], [x - 10, by + 18], [x - 3, by + 15]], bowDark);
  polygon(ctx, [[x + 2, by + 3], [x + 10, by + 18], [x + 3, by + 15]], bowDark);
  circle(ctx, x, by, 5.5, bowColor, bowDark, 1.2);
  circle(ctx, x - 1.5, by - 1.5, 1.6, withAlpha('#ffffff', 0.45));
}
