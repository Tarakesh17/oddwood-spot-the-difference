// scene-sunken-library.js — Scene 5, "The Sunken Library" (Master Spy, 12 differences).
// A drowned reading hall where a bespectacled octopus librarian studies an open book
// between coral-grown shelves, drifting jellyfish and a curious sea turtle. `alt(id)`
// switches each spot to its altered version.

import {
  TAU,
  circle,
  createRandom,
  drawFish,
  drawFlower,
  drawGrain,
  drawStar,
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
  sparkle,
  withAlpha,
} from './toolkit.js';

export const sunkenLibrary = {
  id: 'sunken-library',
  index: 4,
  title: 'The Sunken Library',
  blurb: 'Lost stories under the sea',
  difficulty: 'Master Spy',
  timeLimit: 90,
  seed: 71,
  diffs: [
    { id: 'jelly-missing', x: 188, y: 134, r: 28 },
    { id: 'keystone-star', x: 300, y: 76, r: 26 },
    { id: 'jelly-color', x: 536, y: 86, r: 32 },
    { id: 'turtle-flip', x: 146, y: 196, r: 36 },
    { id: 'puffer-spikes', x: 196, y: 238, r: 28 },
    { id: 'book-gone-left', x: 64, y: 326, r: 26 },
    { id: 'book-swap-right', x: 543, y: 401, r: 24 },
    { id: 'octopus-glasses', x: 306, y: 348, r: 34 },
    { id: 'desk-book-extra', x: 241, y: 372, r: 28 },
    { id: 'fish-flip', x: 392, y: 190, r: 28 },
    { id: 'coral-color', x: 556, y: 496, r: 34 },
    { id: 'clam-pearl', x: 464, y: 510, r: 28 },
  ],
  paint(ctx, alt, t = 0) {
    paintWaterAndWall(ctx, alt, t);
    paintWindows(ctx, alt);
    paintPillars(ctx, t);
    paintFloor(ctx);
    paintVines(ctx, t);
    paintJellyfish(ctx, alt, t);
    paintSwimmers(ctx, alt, t);
    paintBookcases(ctx, alt);
    paintForegroundSea(ctx, alt, t);
    paintDeskAndOctopus(ctx, alt, t);
    drawGrain(ctx, 0, 0, 606, 548, 0.05);
    drawVignette(ctx, 0, 0, 606, 548, '#02121f', 0.36);
  },
};

// ---- water, wall, windows, pillars --------------------------------------------------

function paintWaterAndWall(ctx, alt, t) {
  // Open water above the hall
  fillRect(ctx, 0, 0, 606, 548, linear(ctx, 0, 0, 0, 548, [
    [0, '#1f88a0'],
    [0.22, '#156780'],
    [0.5, '#0d4566'],
    [0.82, '#092f50'],
    [1, '#06223c'],
  ]));

  // Light shafts slanting down from the surface
  const shaft = (x0, w, drop, alpha) => {
    const sway = Math.sin(t * 0.6 + x0) * 6;
    polygon(ctx, [[x0, 0], [x0 + w, 0], [x0 + w + drop + sway, 470], [x0 + drop * 0.55 + sway, 470]], linear(ctx, 0, 0, 0, 470, [
      [0, withAlpha('#bff4ff', alpha)],
      [0.6, withAlpha('#bff4ff', alpha * 0.4)],
      [1, withAlpha('#bff4ff', 0)],
    ]));
  };
  shaft(72, 52, 160, 0.11);
  shaft(258, 58, 170, 0.1);
  shaft(446, 50, 150, 0.1);
  shaft(0, 40, 90, 0.07);

  // Drowned stone wall with arched window openings
  fillRect(ctx, 0, 46, 606, 404, linear(ctx, 0, 46, 0, 450, [
    [0, '#123f5c'],
    [0.5, '#0e3550'],
    [1, '#0a2a44'],
  ]));
  // Stone block joints
  ctx.save();
  ctx.strokeStyle = withAlpha('#06202f', 0.4);
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = 66 + row * 46;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(606, y);
    ctx.stroke();
    const off = row % 2 === 0 ? 0 : 38;
    for (let x = off; x < 606; x += 76) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 46);
      ctx.stroke();
    }
  }
  ctx.restore();
  // Top cornice of the wall
  fillRect(ctx, 0, 40, 606, 12, '#1a506e');
  fillRect(ctx, 0, 40, 606, 3, withAlpha('#6fc4d8', 0.4));
  fillRect(ctx, 0, 52, 606, 3, withAlpha('#041826', 0.6));
  // Coral crust patches on the stone
  const rnd = createRandom(707);
  for (let i = 0; i < 22; i++) {
    const x = rnd() * 606;
    const y = 60 + rnd() * 370;
    ellipse(ctx, x, y, 8 + rnd() * 16, 3 + rnd() * 5, rnd() * 0.6, withAlpha(rnd() > 0.5 ? '#2a7a72' : '#1a5a6e', 0.4));
  }
  void alt;
}

const ARCHES = [
  { cx: 112, w: 96, top: 62, spring: 112, bottom: 302 },
  { cx: 300, w: 96, top: 62, spring: 112, bottom: 302 },
  { cx: 488, w: 96, top: 62, spring: 112, bottom: 302 },
];

function archPath(ctx, a, grow = 0) {
  const r = a.w / 2 + grow;
  ctx.beginPath();
  ctx.moveTo(a.cx - r, a.bottom + grow);
  ctx.lineTo(a.cx - r, a.spring);
  ctx.arc(a.cx, a.spring, r, Math.PI, 0);
  ctx.lineTo(a.cx + r, a.bottom + grow);
  ctx.closePath();
}

function paintWindows(ctx, alt) {
  for (const a of ARCHES) {
    // Stone reveal
    ctx.save();
    archPath(ctx, a, 9);
    ctx.fillStyle = '#1c5470';
    ctx.fill();
    ctx.restore();

    // Glass: brighter water beyond the hall
    ctx.save();
    archPath(ctx, a);
    ctx.fillStyle = linear(ctx, 0, 62, 0, 302, [
      [0, '#63d2d8'],
      [0.45, '#2ea2b8'],
      [1, '#136486'],
    ]);
    ctx.fill();
    ctx.clip();

    // Sun rays in the glass
    for (const [sx, sw] of [[a.cx - 34, 16], [a.cx + 4, 20], [a.cx + 34, 12]]) {
      polygon(ctx, [[sx, 62], [sx + sw, 62], [sx + sw + 44, 302], [sx + 30, 302]], withAlpha('#d8f8ff', 0.14));
    }
    // Distant fish silhouettes
    const rnd = createRandom(810 + a.cx);
    for (let i = 0; i < 4; i++) {
      const fx = a.cx - 36 + rnd() * 72;
      const fy = 106 + rnd() * 160;
      ellipse(ctx, fx, fy, 6 + rnd() * 4, 2.4, 0, withAlpha('#0a3f5c', 0.4));
      polygon(ctx, [[fx - 5, fy], [fx - 11, fy - 3.5], [fx - 11, fy + 3.5]], withAlpha('#0a3f5c', 0.4));
    }
    // Little sand floor beyond
    ellipse(ctx, a.cx, 302, 60, 16, 0, withAlpha('#0e5470', 0.7));
    ctx.restore();

    // Stone frame
    ctx.save();
    archPath(ctx, a);
    ctx.strokeStyle = '#2a6a88';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.strokeStyle = withAlpha('#041826', 0.65);
    ctx.lineWidth = 2.4;
    archPath(ctx, a, 4.5);
    ctx.stroke();
    ctx.strokeStyle = withAlpha('#8fe0f0', 0.35);
    ctx.lineWidth = 1.6;
    archPath(ctx, a, -4);
    ctx.stroke();
    ctx.restore();

    // Mullion cross
    ctx.save();
    archPath(ctx, a);
    ctx.clip();
    ctx.strokeStyle = withAlpha('#0a3148', 0.8);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(a.cx, 62);
    ctx.lineTo(a.cx, 302);
    ctx.moveTo(a.cx - 52, 158);
    ctx.lineTo(a.cx + 52, 158);
    ctx.moveTo(a.cx - 52, 232);
    ctx.lineTo(a.cx + 52, 232);
    ctx.stroke();
    ctx.restore();
    // Sill
    fillRoundRect(ctx, a.cx - 58, 300, 116, 9, 3, '#215c78');
    fillRoundRect(ctx, a.cx - 58, 300, 116, 3, 1.5, withAlpha('#8fe0f0', 0.35));
  }

  // Keystone medallion above the centre arch: gold star on the left, bare stone on the right.
  const kx = 300;
  const ky = 74;
  circle(ctx, kx, ky, 14, radial(ctx, kx - 4, ky - 5, 2, kx, ky, 15, [
    [0, '#6fb8d0'],
    [1, '#2a6a88'],
  ]), '#0c3248', 2);
  if (!alt('keystone-star')) {
    glow(ctx, kx, ky, 18, '#ffd166', 0.4);
    drawStar(ctx, kx, ky, 9, 5, 0.46, -Math.PI / 2, '#ffd166', '#8a5a1c', 1.4);
  } else {
    circle(ctx, kx, ky, 3, withAlpha('#0c3248', 0.5));
  }
}

function paintPillars(ctx, t) {
  for (const px of [210, 396]) {
    // Capital
    fillRoundRect(ctx, px - 20, 44, 42, 14, 3, '#235c78');
    fillRoundRect(ctx, px - 16, 58, 32, 10, 2, '#1c4e6a');
    fillRoundRect(ctx, px - 20, 44, 42, 4, 2, withAlpha('#8fe0f0', 0.35));
    // Shaft
    fillRect(ctx, px - 13, 68, 26, 390, linear(ctx, px - 13, 0, px + 13, 0, [
      [0, '#1a4c68'],
      [0.3, '#3a7f9a'],
      [0.62, '#286280'],
      [1, '#153f5a'],
    ]));
    // Vertical fluting
    for (const fx of [px - 6, px + 1, px + 7]) {
      line(ctx, fx, 70, fx, 456, withAlpha('#0c3248', 0.45), 1.6);
    }
    // Stone joints
    for (const jy of [150, 230, 310, 390]) {
      line(ctx, px - 13, jy, px + 13, jy, withAlpha('#0a2c44', 0.6), 2);
    }
    // Base
    fillRoundRect(ctx, px - 16, 450, 34, 10, 2, '#1c4e6a');
    fillRoundRect(ctx, px - 20, 458, 42, 12, 3, '#235c78');
    // Seaweed wrapped around the shaft
    const sway = Math.sin(t * 1.2 + px) * 2;
    ctx.save();
    ctx.strokeStyle = '#2f8f7c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px - 12, 110);
    ctx.bezierCurveTo(px - 2, 150, px + 12, 190, px - 10 + sway * 0.4, 244);
    ctx.bezierCurveTo(px + 8, 286, px - 14, 320, px - 6 + sway * 0.5, 360);
    ctx.stroke();
    ctx.strokeStyle = '#3fa88e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px - 12, 110);
    ctx.bezierCurveTo(px - 2, 150, px + 12, 190, px - 10 + sway * 0.4, 244);
    ctx.stroke();
    ctx.restore();
    // Leaf nubs on seaweed
    for (const [lx, ly, rot] of [[px - 4, 148, -0.6], [px + 9, 196, 0.5], [px - 8, 262, -0.5], [px + 2, 318, 0.6]]) {
      ellipse(ctx, lx, ly, 7, 3.4, rot, '#3fa88e');
    }
    // A starfish clinging to the left pillar
    if (px === 210) {
      drawStar(ctx, px + 9, 414, 10, 5, 0.5, 0.3, '#ff9a6b', '#b85a3a', 1.2);
    }
  }
}

// ---- floor --------------------------------------------------------------------------

function paintFloor(ctx) {
  fillRect(ctx, 0, 446, 606, 102, linear(ctx, 0, 446, 0, 548, [
    [0, '#0e3e5c'],
    [0.4, '#0a3050'],
    [1, '#06203a'],
  ]));
  // Tile lines in mild perspective
  ctx.save();
  ctx.strokeStyle = withAlpha('#4fa8c0', 0.16);
  ctx.lineWidth = 1.6;
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(303 + i * 30, 446);
    ctx.lineTo(303 + i * 76, 548);
    ctx.stroke();
  }
  for (const fy of [478, 512]) {
    ctx.beginPath();
    ctx.moveTo(0, fy);
    ctx.lineTo(606, fy);
    ctx.stroke();
  }
  ctx.restore();
  // Sand drifts
  const rnd = createRandom(775);
  for (let i = 0; i < 12; i++) {
    const x = 20 + rnd() * 566;
    const y = 486 + rnd() * 52;
    ellipse(ctx, x, y, 24 + rnd() * 34, 5 + rnd() * 5, (rnd() - 0.5) * 0.2, withAlpha('#3f7a86', 0.3));
  }
  // Soft caustic glints on the floor
  for (const [x, y, rx] of [[150, 500, 26], [340, 512, 34], [520, 470, 20]]) {
    ellipse(ctx, x, y, rx, 5, 0, withAlpha('#8fe0f0', 0.12));
  }
}

// ---- hanging kelp, jellyfish, swimmers ----------------------------------------------

function paintVines(ctx, t) {
  const strands = [
    { x: 34, len: 92, lean: 14, c: '#1f7a6e' },
    { x: 52, len: 60, lean: -8, c: '#2f9a84' },
    { x: 254, len: 54, lean: 10, c: '#1f7a6e' },
    { x: 420, len: 72, lean: -12, c: '#2f9a84' },
    { x: 574, len: 84, lean: -10, c: '#1f7a6e' },
  ];
  for (const s of strands) {
    const sway = Math.sin(t * 1.1 + s.x * 0.1) * 4;
    ctx.save();
    ctx.strokeStyle = s.c;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.x, 0);
    ctx.quadraticCurveTo(s.x + s.lean * 0.4, s.len * 0.5, s.x + s.lean + sway, s.len);
    ctx.stroke();
    for (let i = 1; i <= 3; i++) {
      const k = i / 3.4;
      ellipse(ctx, s.x + s.lean * k * 0.6 + sway * k * 0.5, s.len * k, 7, 3.2, i % 2 ? 0.6 : -0.6, s.c);
    }
    ctx.restore();
  }
}

function drawJelly(ctx, x, y, r, color, t, phase) {
  const pulse = 1 + 0.04 * Math.sin(t * 2.2 + phase);
  glow(ctx, x, y, r * 3.1 * pulse, color, 0.36);
  // Tentacles
  ctx.save();
  ctx.strokeStyle = withAlpha(color, 0.75);
  ctx.lineWidth = Math.max(1.8, r * 0.1);
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const tx = x - r * 0.55 + i * r * 0.37;
    const sway = Math.sin(t * 2.4 + phase + i * 1.3) * r * 0.16;
    ctx.beginPath();
    ctx.moveTo(tx, y + r * 0.55);
    ctx.bezierCurveTo(tx + sway, y + r * 1.2, tx - sway, y + r * 1.9, tx + sway * 0.6, y + r * (2.4 + (i % 2) * 0.35));
    ctx.stroke();
  }
  ctx.restore();
  // Dome
  const dome = radial(ctx, x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.25, [
    [0, '#fff4fa'],
    [0.4, color],
    [1, withAlpha(color, 0.85)],
  ]);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - r, y + r * 0.32);
  ctx.bezierCurveTo(x - r * 1.04, y - r * 0.7, x - r * 0.5, y - r * 1.05, x, y - r * 1.05);
  ctx.bezierCurveTo(x + r * 0.5, y - r * 1.05, x + r * 1.04, y - r * 0.7, x + r, y + r * 0.32);
  ctx.quadraticCurveTo(x + r * 0.72, y + r * 0.5, x + r * 0.4, y + r * 0.3);
  ctx.quadraticCurveTo(x, y + r * 0.56, x - r * 0.4, y + r * 0.3);
  ctx.quadraticCurveTo(x - r * 0.72, y + r * 0.5, x - r, y + r * 0.32);
  ctx.closePath();
  ctx.fillStyle = dome;
  ctx.fill();
  ctx.strokeStyle = withAlpha('#ffffff', 0.55);
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
  // Inner glint and spots
  ellipse(ctx, x - r * 0.34, y - r * 0.42, r * 0.26, r * 0.14, -0.5, withAlpha('#ffffff', 0.6));
  circle(ctx, x + r * 0.25, y - r * 0.1, r * 0.1, withAlpha('#ffffff', 0.45));
  circle(ctx, x - r * 0.1, y + r * 0.1, r * 0.08, withAlpha('#ffffff', 0.4));
}

function paintJellyfish(ctx, alt, t) {
  drawJelly(ctx, 78, 88, 23, '#ff8fb1', t, 0);
  if (!alt('jelly-missing')) drawJelly(ctx, 188, 134, 15, '#7fe6ff', t, 1.6);
  drawJelly(ctx, 536, 86, 20, alt('jelly-color') ? '#5fe3b4' : '#a586ff', t, 3.1);
}

function drawTurtle(ctx, alt) {
  const x = 146;
  const y = 196;
  const dir = alt('turtle-flip') ? 1 : -1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Back flipper
  ellipse(ctx, -22, 12, 10, 5, 0.7, '#2f8a70');
  // Front flipper
  ellipse(ctx, 14, 15, 13, 6, -0.55, '#3fa88e');
  // Shell
  ellipse(ctx, 0, 0, 27, 19, 0, radial(ctx, -8, -7, 2, 0, 0, 29, [
    [0, '#8fe0b8'],
    [0.5, '#3fa88e'],
    [1, '#226a5c'],
  ]), '#174e48', 2);
  // Shell plates
  ctx.save();
  ctx.strokeStyle = withAlpha('#174e48', 0.65);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 11, 8, 0, 0, TAU);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 8, Math.sin(a) * 6);
    ctx.lineTo(Math.cos(a) * 23, Math.sin(a) * 16);
    ctx.stroke();
  }
  ctx.restore();
  ellipse(ctx, -8, -7, 7, 3.2, -0.3, withAlpha('#d8ffe8', 0.5));
  // Head and neck
  fillRoundRect(ctx, 18, -7, 16, 13, 6, '#3fa88e');
  circle(ctx, 36, -1, 9, '#57c4a0');
  circle(ctx, 40, -3, 2.2, '#12202e');
  circle(ctx, 40.6, -3.6, 0.8, '#ffffff');
  circle(ctx, 43, 2, 1.6, withAlpha('#174e48', 0.5));
  // Tail
  polygon(ctx, [[-25, 0], [-36, 4], [-26, 7]], '#2f8a70');
  ctx.restore();
}

function drawPuffer(ctx, alt) {
  const x = 196;
  const y = 238;
  glow(ctx, x, y, 34, '#ffe08a', 0.22);
  // Spikes around the round body (left only)
  if (!alt('puffer-spikes')) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.15;
      const bx = x + Math.cos(a) * 16;
      const by = y + Math.sin(a) * 16;
      const tx = x + Math.cos(a) * 24;
      const ty = y + Math.sin(a) * 24;
      const nx = Math.cos(a + Math.PI / 2) * 3.2;
      const ny = Math.sin(a + Math.PI / 2) * 3.2;
      polygon(ctx, [[bx + nx, by + ny], [tx, ty], [bx - nx, by - ny]], '#ffe8a8', '#a87a3a', 1);
    }
  }
  // Tail
  polygon(ctx, [[x - 15, y], [x - 27, y - 8], [x - 24, y], [x - 27, y + 8]], '#f0b45c', '#a87a3a', 1.2);
  // Side fin
  ellipse(ctx, x + 2, y + 3, 8, 5, 0.5, '#ffd06b', '#a87a3a', 1.2);
  // Body
  circle(ctx, x, y, 17, radial(ctx, x - 6, y - 6, 2, x, y, 19, [
    [0, '#fff8d0'],
    [0.5, '#ffe08a'],
    [1, '#e8a850'],
  ]), '#a87a3a', 1.8);
  ellipse(ctx, x + 2, y + 8, 11, 6, 0, withAlpha('#fff8e0', 0.8));
  // Face
  circle(ctx, x + 7, y - 4, 4.2, '#ffffff', '#a87a3a', 1.2);
  circle(ctx, x + 8, y - 4, 2.1, '#1a2634');
  circle(ctx, x + 8.6, y - 4.6, 0.7, '#ffffff');
  ellipse(ctx, x + 12, y + 3, 3.2, 2.4, 0, '#ff8f7a', '#a85a4a', 1);
  circle(ctx, x - 4, y - 5, 1.6, withAlpha('#d8953a', 0.7));
  circle(ctx, x - 7, y + 2, 1.3, withAlpha('#d8953a', 0.7));
  circle(ctx, x - 1, y + 6, 1.5, withAlpha('#d8953a', 0.7));
}

function paintSwimmers(ctx, alt, t) {
  drawTurtle(ctx, alt);
  drawPuffer(ctx, alt);

  // School of golden fish: three on the left, with the middle fish flipped on the right.
  drawFish(ctx, 360, 174, 25, '#ffc94d', '#ff8f5a', -1, t * 2 + 0.4, '#fff0c0', '#a86a2a');
  drawFish(ctx, 392, 190, 27, '#ffb04a', '#ff7c62', alt('fish-flip') ? 1 : -1, t * 2 + 1.5, '#ffe2b0', '#a86a2a');
  drawFish(ctx, 366, 207, 22, '#ffe08a', '#ff8f5a', -1, t * 2 + 2.6, '#fff6d8', '#a86a2a');

  // Bubbles drifting up from the librarian's desk corner
  for (const [bx, by, br] of [[226, 300, 4], [232, 274, 2.6], [222, 250, 3.2], [234, 216, 2.2], [404, 320, 3.6], [412, 286, 2.4], [402, 248, 3], [416, 204, 2], [326, 300, 2.6], [334, 270, 2]]) {
    circle(ctx, bx + Math.sin(t * 1.4 + by) * 2, by, br, withAlpha('#bff4ff', 0.16), withAlpha('#bff4ff', 0.55), 1.2);
    circle(ctx, bx + Math.sin(t * 1.4 + by) * 2 - br * 0.3, by - br * 0.3, br * 0.28, withAlpha('#ffffff', 0.7));
  }

  // A tiny drifting sparkle mote
  sparkle(ctx, 262, 200, 5 + Math.sin(t * 2 + 1) * 1.2, '#d8f8ff', 0.6, 0.3);
  sparkle(ctx, 452, 266, 4 + Math.sin(t * 2 + 3) * 1, '#d8f8ff', 0.5, 0.5);
}

// ---- bookcases ----------------------------------------------------------------------

const LEFT_CASE = {
  x: 16,
  top: 262,
  bottom: 452,
  rows: [
    { base: 300, books: [[30, 11, 28, '#e86a58'], [42, 9, 31, '#ffc94d'], [52, 12, 26, '#4fa8b8'], [65, 8, 30, '#a586ff'], [74, 13, 24, '#ff8fb1'], [88, 9, 31, '#e8e0c8'], [98, 12, 27, '#5fb87a'], [111, 9, 30, '#ffb454'], [121, 13, 25, '#e86a58'], [135, 10, 29, '#6fd6ff']] },
    { base: 344, books: [[30, 12, 31, '#4fa8b8'], [43, 14, 34, '#e86a58'], [58, 12, 37, '#ffc94d', 'gold'], [71, 9, 30, '#6fd6ff'], [81, 13, 35, '#5fb87a'], [95, 8, 32, '#fff1dc'], [104, 13, 28, '#ff8fb1'], [118, 10, 36, '#e8b45c'], [129, 16, 30, '#a586ff']] },
    { base: 388, books: [[30, 10, 29, '#ffb454'], [41, 12, 25, '#e86a58'], [54, 8, 32, '#fff1dc'], [63, 11, 27, '#a586ff'], [75, 13, 31, '#4fa8b8'], [89, 9, 24, '#ffc94d'], [99, 12, 30, '#ff8fb1'], [112, 10, 33, '#5fb87a'], [123, 11, 26, '#e86a58'], [135, 10, 29, '#6fd6ff']] },
    { base: 446, books: [[30, 14, 42, '#5fb87a'], [45, 11, 46, '#e86a58'], [57, 13, 38, '#ffc94d'], [71, 10, 44, '#a586ff'], [82, 14, 40, '#4fa8b8'], [97, 11, 47, '#fff1dc'], [109, 13, 41, '#ff8fb1'], [123, 11, 45, '#e8b45c'], [135, 10, 39, '#6fd6ff']] },
  ],
};

const RIGHT_CASE = {
  x: 462,
  top: 330,
  bottom: 458,
  rows: [
    { base: 374, books: [[474, 12, 30, '#ffb454'], [487, 9, 33, '#4fa8b8'], [497, 13, 27, '#ff8fb1'], [511, 8, 32, '#fff1dc'], [520, 12, 29, '#5fb87a'], [533, 10, 34, '#a586ff'], [544, 13, 26, '#e86a58'], [558, 9, 31, '#ffc94d'], [568, 16, 28, '#6fd6ff']] },
    { base: 418, books: [[474, 11, 30, '#e86a58'], [486, 13, 26, '#ffc94d'], [500, 9, 33, '#5fb87a'], [510, 12, 29, '#6fd6ff'], [523, 11, 32, '#ff8fb1'], [537, 12, 30, '#6fd6ff', 'swap'], [551, 9, 34, '#fff1dc'], [561, 12, 27, '#4fa8b8'], [574, 10, 31, '#ffb454']] },
    { base: 450, books: [[474, 14, 20, '#4fa8b8'], [489, 10, 22, '#fff1dc'], [500, 13, 18, '#ff8fb1'], [514, 11, 21, '#ffc94d'], [526, 14, 19, '#a586ff'], [541, 10, 22, '#e86a58'], [552, 13, 18, '#5fb87a'], [566, 11, 21, '#6fd6ff'], [578, 8, 19, '#ffb454']] },
  ],
};

function drawBook(ctx, x, w, h, base, color, special = null) {
  const y = base - h;
  fillRoundRect(ctx, x, y, w, h, 2, linear(ctx, x, y, x + w, base, [
    [0, color],
    [1, withAlpha('#03121f', 0.28)],
  ]));
  // Spine shading and bands
  fillRect(ctx, x, y, 2.2, h, withAlpha('#ffffff', 0.25));
  fillRect(ctx, x + w - 2, y, 2, h, withAlpha('#03121f', 0.35));
  if (special === 'gold') {
    fillRect(ctx, x, y + 5, w, 3, '#7a4c10');
    fillRect(ctx, x, y + h - 9, w, 3, '#7a4c10');
    drawStar(ctx, x + w / 2, y + h / 2, 4.2, 5, 0.46, -Math.PI / 2, '#7a4c10');
    fillRect(ctx, x, y, w, 2.4, withAlpha('#fff4dc', 0.55));
  } else {
    fillRect(ctx, x, y + 4, w, 1.8, withAlpha('#03121f', 0.35));
    fillRect(ctx, x, base - 5, w, 1.8, withAlpha('#03121f', 0.35));
    if (w >= 11) circle(ctx, x + w / 2, y + h * 0.36, 1.8, withAlpha('#fff4dc', 0.6));
  }
}

function drawCase(ctx, c, alt, side) {
  // Back panel
  fillRect(ctx, c.x + 4, c.top + 4, 140 - 4, c.bottom - c.top - 4, '#0f2f42');
  // Side posts
  fillRect(ctx, c.x, c.top, 12, c.bottom - c.top, linear(ctx, c.x, 0, c.x + 12, 0, [
    [0, '#5a4038'],
    [0.5, '#7a5848'],
    [1, '#3f2c2c'],
  ]));
  fillRect(ctx, c.x + 132, c.top, 14, c.bottom - c.top, linear(ctx, c.x + 132, 0, c.x + 146, 0, [
    [0, '#3f2c2c'],
    [0.5, '#6b4a40'],
    [1, '#3a2828'],
  ]));
  // Top slab
  fillRoundRect(ctx, c.x - 6, c.top - 8, 156, 12, 3, '#7a5848');
  fillRoundRect(ctx, c.x - 6, c.top - 8, 156, 4, 2, withAlpha('#e8c4a0', 0.4));
  // Rows
  for (const row of c.rows) {
    for (const [bx, bw, bh, color, tag] of row.books) {
      if (tag === 'gold' && side === 'left' && alt('book-gone-left')) continue;
      let fill = color;
      if (tag === 'swap') fill = alt('book-swap-right') ? '#ff7c62' : '#6fd6ff';
      drawBook(ctx, bx, bw, bh, row.base, fill, tag === 'gold' ? 'gold' : null);
    }
    // Shelf board under the row (except the last, used as base)
    fillRoundRect(ctx, c.x + 6, row.base, 132, 7, 2, '#6b4a40');
    fillRoundRect(ctx, c.x + 6, row.base, 132, 2.4, 1.2, withAlpha('#e8c4a0', 0.35));
    fillRect(ctx, c.x + 6, row.base + 7, 132, 3, withAlpha('#03121f', 0.4));
  }
  // Foot of the case
  fillRoundRect(ctx, c.x - 2, c.bottom, 150, 10, 3, '#4a3430');
}

function paintBookcases(ctx, alt) {
  drawCase(ctx, LEFT_CASE, alt, 'left');
  drawCase(ctx, RIGHT_CASE, alt, 'right');

  // Conch shell and starfish on top of the left case
  ctx.save();
  ctx.translate(74, 246);
  ellipse(ctx, 0, 0, 17, 12, -0.2, '#ffd0c0', '#b87a6a', 1.6);
  ctx.save();
  ctx.strokeStyle = '#c98a7a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let a = 0; a < TAU * 1.2; a += 0.2) {
    const r = 1 + a * 1.1;
    const px = -3 + Math.cos(a) * r;
    const py = 1 + Math.sin(a) * r;
    if (a === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
  ellipse(ctx, 8, -4, 7, 4, -0.3, withAlpha('#ffffff', 0.45));
  ctx.restore();
  drawStar(ctx, 124, 252, 11, 5, 0.5, 0.25, '#ff9a6b', '#b85a3a', 1.2);

  // Orb lamp and coral sprig on top of the right case
  ctx.save();
  ctx.translate(580, 312);
  glow(ctx, 0, 0, 26, '#8fe8ff', 0.4);
  circle(ctx, 0, 0, 13, radial(ctx, -4, -4, 1, 0, 0, 14, [
    [0, '#e2fbff'],
    [0.5, '#7fd6ea'],
    [1, '#2a8aa8'],
  ]), '#0f4258', 1.6);
  ellipse(ctx, -4, -5, 4, 2.4, -0.5, withAlpha('#ffffff', 0.7));
  fillRoundRect(ctx, -9, 12, 18, 6, 2.5, '#c9892e', '#5e3a12', 1.2);
  ctx.restore();
  ctx.save();
  ctx.translate(492, 322);
  fillRoundRect(ctx, -9, 0, 18, 8, 2, '#2f7a8a');
  for (const [rot, len, c] of [[-2.4, 17, '#ff9a6b'], [-1.55, 22, '#ffb48a'], [-0.7, 17, '#ff9a6b'], [-2.9, 11, '#e86a58'], [-0.25, 11, '#e86a58']]) {
    ctx.save();
    ctx.translate(0, 0);
    ctx.rotate(rot);
    fillRoundRect(ctx, 0, -3, len, 6, 3, c);
    circle(ctx, len, 0, 3, withAlpha('#ffe0c0', 0.7));
    ctx.restore();
  }
  ctx.restore();
}

// ---- foreground sea life ------------------------------------------------------------

function paintForegroundSea(ctx, alt, t) {
  // Kelp cluster, bottom left
  const sway = Math.sin(t * 1.1) * 4;
  const kelp = [
    { pts: [[14, 548], [2, 470], [22, 404], [10 + sway, 350]], w: 7, c: '#1c6e66' },
    { pts: [[36, 548], [54, 482], [38, 424], [58 + sway, 372]], w: 8, c: '#278a76' },
    { pts: [[62, 548], [78, 500], [64, 458], [84 + sway, 418]], w: 6, c: '#1c6e66' },
    { pts: [[6, 548], [26, 510], [8, 466], [24 + sway, 430]], w: 6, c: '#2f9a84' },
  ];
  for (const k of kelp) {
    ctx.save();
    ctx.strokeStyle = k.c;
    ctx.lineWidth = k.w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(k.pts[0][0], k.pts[0][1]);
    ctx.bezierCurveTo(k.pts[1][0], k.pts[1][1], k.pts[2][0], k.pts[2][1], k.pts[3][0], k.pts[3][1]);
    ctx.stroke();
    // Blades along the stalk
    ctx.fillStyle = withAlpha(k.c, 0.95);
    for (const [lx, ly, rot] of [[k.pts[1][0] + 10, k.pts[1][1], 0.5], [k.pts[2][0] - 10, k.pts[2][1], -0.5], [k.pts[2][0] + 12, k.pts[2][1] - 22, 0.6]]) {
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.ellipse(8, 0, 13, 4.5, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Starfish on the sand, centre-left
  drawStar(ctx, 116, 522, 14, 5, 0.5, 0.35, '#ff9a6b', '#b85a3a', 1.4);
  circle(ctx, 116, 522, 3, '#ffd0b0');
  // A couple of pebbles
  ellipse(ctx, 156, 534, 8, 3.6, 0.1, '#144058');
  ellipse(ctx, 204, 542, 6, 3, -0.2, '#1a4a64');

  // Clamshell with glowing pearl, bottom centre-right
  const cx = 464;
  const cy = 514;
  glow(ctx, cx, cy - 4, 30, '#ffe2b0', alt('clam-pearl') ? 0.12 : 0.32);
  // Bottom shell half
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 27, cy + 12);
  ctx.quadraticCurveTo(cx - 24, cy - 6, cx, cy - 9);
  ctx.quadraticCurveTo(cx + 24, cy - 6, cx + 27, cy + 12);
  ctx.quadraticCurveTo(cx, cy + 22, cx - 27, cy + 12);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, cx - 27, cy - 9, cx + 27, cy + 18, [
    [0, '#ffd0dc'],
    [0.5, '#ff9db8'],
    [1, '#c96a8e'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#8a3a5a';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // Shell ridges
  ctx.strokeStyle = withAlpha('#8a3a5a', 0.4);
  ctx.lineWidth = 1.4;
  for (const dx of [-16, -8, 0, 8, 16]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 0.4, cy + 14);
    ctx.quadraticCurveTo(cx + dx, cy + 2, cx + dx * 1.2, cy - 5 + Math.abs(dx) * 0.35);
    ctx.stroke();
  }
  ctx.restore();
  // Pearl: present on the left, missing on the right
  if (!alt('clam-pearl')) {
    circle(ctx, cx, cy - 6, 8.5, radial(ctx, cx - 3, cy - 9, 1, cx, cy - 6, 9.5, [
      [0, '#ffffff'],
      [0.5, '#fff1d0'],
      [1, '#d8b48a'],
    ]), withAlpha('#b88a5a', 0.6), 1.2);
    circle(ctx, cx - 3, cy - 9, 2.2, withAlpha('#ffffff', 0.9));
  } else {
    ellipse(ctx, cx, cy - 4, 16, 4.5, 0, withAlpha('#7a2a4a', 0.5));
  }
  // Small open shell lip behind
  ellipse(ctx, cx - 20, cy + 12, 7, 3.4, 0.5, '#e88aa6');
  ellipse(ctx, cx + 21, cy + 11, 6.5, 3.2, -0.5, '#e88aa6');

  // Brain coral: pink on the left, gold on the right
  const coral = alt('coral-color') ? '#ffc94d' : '#ff8fb1';
  const coralDark = alt('coral-color') ? '#c98a2e' : '#c9567e';
  const rx = 556;
  const ry = 496;
  ctx.save();
  ellipse(ctx, rx, ry + 26, 34, 8, 0, withAlpha('#03121f', 0.5));
  ctx.beginPath();
  ctx.moveTo(rx - 30, ry + 24);
  ctx.bezierCurveTo(rx - 34, ry - 8, rx - 18, ry - 28, rx, ry - 28);
  ctx.bezierCurveTo(rx + 18, ry - 28, rx + 34, ry - 8, rx + 30, ry + 24);
  ctx.quadraticCurveTo(rx, ry + 32, rx - 30, ry + 24);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, rx - 10, ry - 12, 3, rx, ry + 4, 38, [
    [0, withAlpha('#ffffff', 0.85)],
    [0.25, coral],
    [1, coralDark],
  ]);
  ctx.fill();
  ctx.strokeStyle = withAlpha('#7a2a4a', 0.45);
  ctx.lineWidth = 2;
  ctx.stroke();
  // Brain grooves
  ctx.save();
  ctx.strokeStyle = withAlpha(coralDark, 0.85);
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (const [y0, amp, ph] of [[ry - 16, 4, 0], [ry - 4, 5, 1], [ry + 8, 4.5, 2], [ry + 17, 3, 3]]) {
    ctx.beginPath();
    for (let x = -24; x <= 24; x += 4) {
      const yy = y0 + Math.sin(x * 0.24 + ph) * amp;
      if (x === -24) ctx.moveTo(rx + x, yy);
      else ctx.lineTo(rx + x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // Tube corals beside it
  const tubes = [[584, 476, 12, 34, '#ff9a4a'], [596, 482, 10, 26, '#ffb454'], [574, 486, 9, 20, '#ff8f5a']];
  for (const [tx, ty, tw, th, tc] of tubes) {
    fillRoundRect(ctx, tx - tw / 2, ty - th, tw, th + 12, tw / 2, linear(ctx, tx - tw / 2, 0, tx + tw / 2, 0, [
      [0, '#ffd09a'],
      [0.4, tc],
      [1, '#b85a2a'],
    ]), '#7a3a1a', 1.5);
    ellipse(ctx, tx, ty - th + 1, tw * 0.32, tw * 0.18, 0, '#5a2418');
  }
  // Little sea grass tufts
  for (const [gx, gy] of [[528, 536], [506, 542], [600, 534]]) {
    for (const dx of [-5, 0, 5]) {
      line(ctx, gx, gy, gx + dx * 1.4 + Math.sin(t * 1.5 + gx) * 2, gy - 14 - Math.abs(dx), '#2f9a84', 2.6);
    }
  }
  void lerp;
}

// ---- desk and octopus librarian -----------------------------------------------------

function tentacle(ctx, pts, width = 12) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#d85e58';
  ctx.lineWidth = width + 3;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
  ctx.stroke();
  ctx.strokeStyle = '#ff8a7a';
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#ffc4b8', 0.7);
  ctx.lineWidth = Math.max(1.6, width * 0.18);
  ctx.beginPath();
  ctx.moveTo(pts[0][0] - 1, pts[0][1] - 2);
  ctx.bezierCurveTo(pts[1][0] - 1, pts[1][1] - 2, pts[2][0] - 1, pts[2][1] - 2, pts[3][0] - 1, pts[3][1] - 2);
  ctx.stroke();
  // Suckers near the tip
  const [tx, ty] = pts[3];
  for (const [dx, dy] of [[-5, 4], [2, 6], [-1, -4]]) {
    circle(ctx, tx + dx, ty + dy, 1.8, withAlpha('#ffdcd0', 0.8));
  }
  ctx.restore();
}

function paintDeskAndOctopus(ctx, alt, t) {
  const cx = 306;

  // --- octopus mantle (behind the desk) ---
  const rx = 37;
  const ry = 33;
  // Soft halo behind the librarian
  glow(ctx, cx, 354, 86, '#ffb48a', 0.16);
  ellipse(ctx, cx, 388, 28, 20, 0, '#e0685e');
  ellipse(ctx, cx, 352, rx, ry, 0, radial(ctx, cx - 12, 338, 4, cx, 356, 44, [
    [0, '#ffc2b0'],
    [0.45, '#ff8a7a'],
    [1, '#d85e58'],
  ]), '#8a3640', 2);
  // Mantle spots and highlight
  ellipse(ctx, cx - 14, 332, 12, 6, -0.5, withAlpha('#ffe2d8', 0.65));
  for (const [dx, dy, r] of [[16, -16, 3.2], [24, -4, 2.4], [-22, -6, 2.4], [8, -22, 2]]) {
    circle(ctx, cx + dx, 352 + dy, r, withAlpha('#ffd0c0', 0.6));
  }
  // Cheeks, smile, eyes
  circle(ctx, cx - 23, 362, 5, withAlpha('#ff5a7a', 0.35));
  circle(ctx, cx + 23, 362, 5, withAlpha('#ff5a7a', 0.35));
  ctx.save();
  ctx.strokeStyle = '#8a3640';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, 360, 7, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.restore();
  for (const ex of [cx - 14, cx + 14]) {
    circle(ctx, ex, 348, 6.4, '#fff8ec', '#8a3640', 1.6);
    circle(ctx, ex + 1, 349, 3.6, '#221a36');
    circle(ctx, ex + 2, 347.6, 1.2, '#ffffff');
  }
  // Spectacles: present on the left, gone on the right.
  if (!alt('octopus-glasses')) {
    ctx.save();
    ctx.strokeStyle = '#ffc94d';
    ctx.lineWidth = 3;
    for (const ex of [cx - 14, cx + 14]) {
      circle(ctx, ex, 348, 11.5, withAlpha('#bff4ff', 0.14), '#ffc94d', 3);
    }
    ctx.beginPath();
    ctx.moveTo(cx - 2.5, 347);
    ctx.quadraticCurveTo(cx, 345, cx + 2.5, 347);
    ctx.moveTo(cx - 25.5, 346);
    ctx.lineTo(cx - 34, 342);
    ctx.moveTo(cx + 25.5, 346);
    ctx.lineTo(cx + 34, 342);
    ctx.stroke();
    // Lens glints
    line(ctx, cx - 19, 344, cx - 15, 340, withAlpha('#ffffff', 0.7), 2);
    line(ctx, cx + 9, 344, cx + 13, 340, withAlpha('#ffffff', 0.7), 2);
    ctx.restore();
  }

  // --- desk ---
  ellipse(ctx, cx, 470, 96, 12, 0, withAlpha('#02121f', 0.55));
  // Base block
  fillRoundRect(ctx, 236, 416, 144, 54, 5, linear(ctx, 0, 416, 0, 470, [
    [0, '#2f6b86'],
    [0.55, '#21516e'],
    [1, '#153a54'],
  ]), '#0c2c42', 2);
  // Carved panels on the front
  ctx.save();
  ctx.strokeStyle = withAlpha('#0c2c42', 0.7);
  ctx.lineWidth = 2.4;
  ctx.strokeRect(246, 426, 52, 34);
  ctx.strokeRect(314, 426, 52, 34);
  ctx.restore();
  drawStar(ctx, 306, 443, 8, 5, 0.46, -Math.PI / 2, withAlpha('#8fe0f0', 0.55));
  for (const wx of [258, 272, 284, 330, 342, 354]) {
    ctx.save();
    ctx.strokeStyle = withAlpha('#4fa8c0', 0.5);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx - 5, 443);
    ctx.quadraticCurveTo(wx - 2.5, 439, wx, 443);
    ctx.quadraticCurveTo(wx + 2.5, 447, wx + 5, 443);
    ctx.stroke();
    ctx.restore();
  }
  // Top slab
  fillRoundRect(ctx, 222, 398, 172, 18, 6, linear(ctx, 0, 398, 0, 416, [
    [0, '#8fd2de'],
    [0.35, '#5aa2b8'],
    [1, '#357690'],
  ]), '#12384e', 2);
  fillRoundRect(ctx, 226, 399, 164, 4, 2, withAlpha('#e2fbff', 0.6));
  // Barnacles / moss on the desk edge
  for (const [bx, by, br] of [[230, 412, 2.6], [238, 414, 1.8], [386, 413, 2.2], [378, 415, 1.6]]) {
    circle(ctx, bx, by, br, withAlpha('#8fe0b8', 0.6));
  }

  // --- tentacles over the desk ---
  tentacle(ctx, [[284, 394], [258, 390], [236, 398], [234, 424]]);
  tentacle(ctx, [[332, 392], [352, 390], [362, 376], [354, 364]], 11);

  // --- open book on the desk ---
  ctx.save();
  // Cover
  polygon(ctx, [[263, 400], [300, 392], [306, 402], [312, 392], [349, 400], [344, 416], [306, 412], [268, 416]], '#1f7a8e', '#0c3a4c', 2);
  // Pages
  polygon(ctx, [[267, 398], [300, 390], [303, 404], [271, 412]], linear(ctx, 267, 398, 303, 404, [
    [0, '#fff8e6'],
    [1, '#f0dfc0'],
  ]), '#c9b48e', 1.2);
  polygon(ctx, [[345, 398], [312, 390], [309, 404], [341, 412]], linear(ctx, 345, 398, 309, 404, [
    [0, '#fff8e6'],
    [1, '#f0dfc0'],
  ]), '#c9b48e', 1.2);
  // Page lines and a tiny fish doodle
  for (const [lx0, ly0, lx1, ly1] of [[273, 398, 296, 393], [275, 403, 297, 398], [277, 407, 292, 403], [316, 393, 338, 398], [315, 398, 337, 403], [315, 403, 330, 407]]) {
    line(ctx, lx0, ly0, lx1, ly1, withAlpha('#8a7a5a', 0.55), 1.4);
  }
  ctx.restore();

  // Front tentacles curl over the book's edges and the desk front
  tentacle(ctx, [[296, 398], [284, 414], [280, 434], [292, 442]], 11);
  tentacle(ctx, [[316, 398], [328, 412], [334, 432], [322, 444]], 11);

  // --- desk book stack: two on the left, three on the right ---
  const stackX = 224;
  fillRoundRect(ctx, stackX, 386, 38, 11, 2.5, '#5fb87a', '#1f5a44', 1.6);
  fillRect(ctx, stackX + 2, 388.5, 34, 2, withAlpha('#fff4dc', 0.4));
  fillRoundRect(ctx, stackX + 4, 376, 30, 10, 2.5, '#e86a58', '#8a3640', 1.6);
  fillRect(ctx, stackX + 6, 378.5, 26, 2, withAlpha('#fff4dc', 0.4));
  if (alt('desk-book-extra')) {
    fillRoundRect(ctx, stackX + 6, 366, 26, 10, 2.5, '#4fa8b8', '#1c5a6e', 1.6);
    fillRect(ctx, stackX + 8, 368.5, 22, 2, withAlpha('#fff4dc', 0.45));
    circle(ctx, stackX + 19, 372, 1.8, '#ffd166');
  }

  // --- shell lamp on the right end of the desk ---
  ctx.save();
  ctx.translate(381, 394);
  glow(ctx, 0, -8, 26, '#ffe2b0', 0.4);
  ctx.beginPath();
  ctx.moveTo(-13, 4);
  ctx.quadraticCurveTo(-14, -8, 0, -10);
  ctx.quadraticCurveTo(14, -8, 13, 4);
  ctx.quadraticCurveTo(0, 9, -13, 4);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, -13, -10, 13, 6, [
    [0, '#ffd0dc'],
    [1, '#e88aa6'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#8a3a5a';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  circle(ctx, 0, -10, 6, radial(ctx, -2, -12, 1, 0, -10, 7, [
    [0, '#ffffff'],
    [0.6, '#ffe6b8'],
    [1, '#f0b878'],
  ]), withAlpha('#a87a4a', 0.6), 1.2);
  ctx.restore();
  void t;
}
