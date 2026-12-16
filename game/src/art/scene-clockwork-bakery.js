// scene-clockwork-bakery.js — Scene 3, "Clockwork Bakery" (Sharp Eyes, 10 differences).
// A sunlit storybook bakery: striped awning, copper pans, a cake under glass, a brass
// pressure gauge and a brick oven tended by clockwork. `alt(id)` picks the altered detail.

import {
  TAU,
  circle,
  createRandom,
  drawFlame,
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
  withAlpha,
} from './toolkit.js';

export const clockworkBakery = {
  id: 'clockwork-bakery',
  index: 2,
  title: 'Clockwork Bakery',
  blurb: 'Fresh bakes and brass gears',
  difficulty: 'Sharp Eyes',
  timeLimit: 100,
  seed: 37,
  diffs: [
    { id: 'clock-hands', x: 352, y: 114, r: 36 },
    { id: 'jam-color', x: 102, y: 160, r: 26 },
    { id: 'plate-stack', x: 150, y: 166, r: 26 },
    { id: 'bowl-pattern', x: 64, y: 264, r: 26 },
    { id: 'ladle-missing', x: 140, y: 102, r: 28 },
    { id: 'gauge-needle', x: 404, y: 66, r: 28 },
    { id: 'cake-tier-color', x: 110, y: 397, r: 28 },
    { id: 'cupcake-missing', x: 286, y: 388, r: 26 },
    { id: 'oven-flame-extra', x: 469, y: 374, r: 28 },
    { id: 'mouse-missing', x: 430, y: 484, r: 32 },
  ],
  paint(ctx, alt, t = 0) {
    paintWall(ctx);
    paintAwning(ctx);
    paintOven(ctx, alt, t);
    paintRail(ctx, alt);
    paintClock(ctx, alt);
    paintShelves(ctx, alt);
    paintCounter(ctx);
    paintCounterItems(ctx, alt, t);
    paintCounterFront(ctx, alt, t);
    drawGrain(ctx, 0, 0, 606, 548, 0.045);
    drawVignette(ctx, 0, 0, 606, 548, '#3a1a12', 0.24);
  },
};

// ---- wall and awning ----------------------------------------------------------------

function paintWall(ctx) {
  fillRect(ctx, 0, 0, 606, 430, linear(ctx, 0, 0, 0, 430, [
    [0, '#f9e2b8'],
    [0.55, '#f3d29c'],
    [1, '#e9bd82'],
  ]));
  // Soft wallpaper stripes
  for (let x = 10; x < 606; x += 34) {
    fillRect(ctx, x, 54, 15, 376, withAlpha('#fff6e0', 0.35));
  }
  // Wainscot line behind the counter
  fillRect(ctx, 0, 386, 606, 44, withAlpha('#c98a56', 0.35));
  fillRect(ctx, 0, 384, 606, 3, withAlpha('#a8643a', 0.4));

  // Framed croissant picture
  fillRoundRect(ctx, 56, 312, 68, 54, 6, '#b87844', '#7a4a28', 2);
  fillRect(ctx, 62, 318, 56, 42, '#fff4dc');
  ctx.save();
  ctx.strokeStyle = '#d9924a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(90, 341, 13, 0.35, Math.PI - 0.35);
  ctx.stroke();
  ctx.strokeStyle = '#b86a34';
  ctx.lineWidth = 2;
  for (const a of [0.9, 1.55, 2.2]) {
    ctx.beginPath();
    ctx.moveTo(90 + Math.cos(a) * 8, 341 + Math.sin(a) * 8);
    ctx.lineTo(90 + Math.cos(a) * 14, 341 + Math.sin(a) * 14);
    ctx.stroke();
  }
  ctx.restore();
  // Order note pinned to the wall
  ctx.save();
  ctx.translate(258, 332);
  ctx.rotate(-0.06);
  fillRoundRect(ctx, -24, -20, 48, 44, 3, '#fff8e8', withAlpha('#b89a70', 0.6), 1.5);
  for (const [ly, lw] of [[-9, 30], [-1, 22], [7, 28], [15, 16]]) {
    fillRoundRect(ctx, -15, ly, lw, 3, 1.5, withAlpha('#b89a70', 0.65));
  }
  circle(ctx, 0, -17, 3.5, '#ff6b5a');
  ctx.restore();
}

function paintAwning(ctx) {
  const colors = ['#ff7c62', '#fff1d6'];
  const seg = 44;
  for (let i = 0; i < 15; i++) {
    const x = i * seg;
    const c = colors[i % 2];
    fillRect(ctx, x, 0, seg, 38, c);
    ctx.beginPath();
    ctx.arc(x + seg / 2, 38, seg / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
  }
  // Shade and seam lines
  fillRect(ctx, 0, 0, 606, 38, linear(ctx, 0, 0, 0, 38, [
    [0, withAlpha('#5a2a1a', 0.18)],
    [0.35, withAlpha('#5a2a1a', 0)],
    [1, withAlpha('#5a2a1a', 0.12)],
  ]));
  fillRect(ctx, 0, 50, 606, 18, linear(ctx, 0, 50, 0, 68, [
    [0, withAlpha('#5a2a1a', 0.22)],
    [1, withAlpha('#5a2a1a', 0)],
  ]));
}

// ---- brick oven and pressure gauge --------------------------------------------------

function ovenPath(ctx) {
  ctx.beginPath();
  ctx.moveTo(374, 420);
  ctx.lineTo(374, 330);
  ctx.quadraticCurveTo(374, 234, 470, 234);
  ctx.quadraticCurveTo(566, 234, 566, 330);
  ctx.lineTo(566, 420);
  ctx.closePath();
}

function paintOven(ctx, alt, t) {
  // Warm spill of firelight around the oven
  glowEllipse(ctx, 470, 400, 120, 46, '#ff9a4a', 0.22);

  // Brass pipe and pressure gauge
  ctx.save();
  ctx.strokeStyle = '#b8762e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(450, 242);
  ctx.lineTo(450, 66);
  ctx.lineTo(423, 66);
  ctx.stroke();
  ctx.strokeStyle = '#f0b45a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(448, 240);
  ctx.lineTo(448, 64);
  ctx.lineTo(423, 64);
  ctx.stroke();
  ctx.restore();
  drawGauge(ctx, alt);

  // Oven brick dome
  ctx.save();
  ovenPath(ctx);
  ctx.fillStyle = linear(ctx, 374, 234, 566, 420, [
    [0, '#d97a4e'],
    [0.5, '#c25e3d'],
    [1, '#96402f'],
  ]);
  ctx.fill();
  ctx.clip();
  // Brick courses
  ctx.strokeStyle = withAlpha('#6e2a20', 0.4);
  ctx.lineWidth = 2;
  for (let row = 0; row < 12; row++) {
    const y = 244 + row * 16;
    ctx.beginPath();
    ctx.moveTo(374, y);
    ctx.lineTo(566, y);
    ctx.stroke();
    const off = row % 2 === 0 ? 0 : 16;
    for (let x = 374 + off; x < 566; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 16);
      ctx.stroke();
    }
  }
  // Soft top highlight
  ctx.strokeStyle = withAlpha('#ffd0a0', 0.35);
  ctx.lineWidth = 6;
  ovenPath(ctx);
  ctx.stroke();
  ctx.restore();

  // Oven mouth
  ctx.beginPath();
  ctx.moveTo(412, 420);
  ctx.lineTo(412, 356);
  ctx.quadraticCurveTo(412, 318, 470, 318);
  ctx.quadraticCurveTo(528, 318, 528, 356);
  ctx.lineTo(528, 420);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, 470, 396, 8, 470, 380, 76, [
    [0, '#ffd166'],
    [0.32, '#ff8f3c'],
    [0.62, '#a83a2a'],
    [1, '#35141f'],
  ]);
  ctx.fill();
  ctx.strokeStyle = '#f0a45c';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#6e2a20', 0.55);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(406, 420);
  ctx.lineTo(406, 356);
  ctx.quadraticCurveTo(406, 312, 470, 312);
  ctx.quadraticCurveTo(534, 312, 534, 356);
  ctx.lineTo(534, 420);
  ctx.stroke();

  // Grate and embers
  line(ctx, 424, 406, 516, 406, '#3a1820', 5);
  ellipse(ctx, 470, 410, 44, 6, 0, withAlpha('#ffcf6b', 0.4));

  // Flames: two on the left, with a third in the middle on the right.
  drawFlame(ctx, 438, 404, 50, 26, '#ff8f3c', '#ffe08a', t + 0.2);
  if (alt('oven-flame-extra')) drawFlame(ctx, 469, 404, 40, 22, '#ffa23c', '#fff0a8', t + 1.4);
  drawFlame(ctx, 500, 404, 44, 24, '#ff8f3c', '#ffe08a', t + 2.3);
}

function drawGauge(ctx, alt) {
  const cx = 404;
  const cy = 66;
  // Bezel
  circle(ctx, cx, cy, 21, radial(ctx, cx - 6, cy - 7, 2, cx, cy, 22, [
    [0, '#ffe0a0'],
    [0.6, '#e0a040'],
    [1, '#a86a24'],
  ]), '#7a4a1c', 2);
  circle(ctx, cx, cy, 16, '#fff6e0', '#b87a30', 1.5);
  // Ticks
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU - Math.PI / 2;
    const r0 = i % 2 === 0 ? 10 : 11.5;
    line(ctx, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * 13.5, cy + Math.sin(a) * 13.5, '#8a5a2e', 1.4);
  }
  // Needle: up-left on the left, up-right on the right.
  const angle = alt('gauge-needle') ? -0.85 : -2.25;
  line(ctx, cx - Math.cos(angle) * 3.5, cy - Math.sin(angle) * 3.5, cx + Math.cos(angle) * 14, cy + Math.sin(angle) * 14, '#d8453a', 3.8);
  circle(ctx, cx, cy, 3.2, '#7a4a1c');
  circle(ctx, cx, cy, 1.3, '#ffc94d');
}

// ---- hanging rail, clock, shelves ---------------------------------------------------

function paintRail(ctx, alt) {
  // Rail with two ceiling hangers
  line(ctx, 60, 54, 60, 70, '#7a4a28', 4);
  line(ctx, 200, 54, 200, 70, '#7a4a28', 4);
  fillRoundRect(ctx, 42, 66, 178, 7, 3.5, '#a8643a');
  fillRoundRect(ctx, 42, 66, 178, 2.5, 1.5, withAlpha('#ffe0b0', 0.5));

  // Copper pan
  line(ctx, 72, 70, 72, 88, '#7a4a28', 3.5);
  circle(ctx, 72, 104, 18, radial(ctx, 66, 97, 2, 72, 104, 19, [
    [0, '#ffd09a'],
    [0.55, '#e09456'],
    [1, '#a8602e'],
  ]), '#7a4220', 1.8);
  circle(ctx, 72, 104, 12, '#b86a3c', '#7a4220', 1.2);
  circle(ctx, 67, 98, 2.4, withAlpha('#fff4dc', 0.65));

  // Whisk
  line(ctx, 106, 70, 106, 94, '#8a5632', 4);
  ctx.save();
  ctx.strokeStyle = '#c98552';
  ctx.lineWidth = 2;
  for (const rx of [-5, 0, 5]) {
    ctx.beginPath();
    ctx.ellipse(106, 106, Math.abs(rx) + 3, 13, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();

  // Ladle: present on the left, gone on the right.
  if (!alt('ladle-missing')) {
    line(ctx, 140, 70, 140, 84, '#7a4a28', 3.5);
    line(ctx, 140, 84, 140, 110, '#c98552', 4.5);
    ctx.save();
    ctx.beginPath();
    ctx.arc(140, 112, 10, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = radial(ctx, 136, 116, 1, 140, 118, 11, [
      [0, '#ffd09a'],
      [1, '#b86a3c'],
    ]);
    ctx.fill();
    ctx.strokeStyle = '#7a4220';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // Small copper pot
  line(ctx, 178, 70, 178, 88, '#7a4a28', 3.5);
  fillRoundRect(ctx, 163, 88, 30, 26, 5, linear(ctx, 163, 88, 193, 114, [
    [0, '#f0a462'],
    [0.5, '#d98548'],
    [1, '#a85c2c'],
  ]), '#7a4220', 1.6);
  fillRoundRect(ctx, 160, 86, 36, 6, 3, '#b86a3c', '#7a4220', 1.4);
  fillRoundRect(ctx, 170, 97, 16, 3, 1.5, withAlpha('#fff4dc', 0.45));
}

function paintClock(ctx, alt) {
  const cx = 352;
  const cy = 114;
  // Wall shadow
  circle(ctx, cx + 3, cy + 5, 38, withAlpha('#5a2a1a', 0.18));
  // Wooden rim then brass ring
  circle(ctx, cx, cy, 38, radial(ctx, cx - 12, cy - 12, 3, cx, cy, 39, [
    [0, '#e0a050'],
    [0.6, '#b8762e'],
    [1, '#8a5220'],
  ]), '#6e3a18', 2);
  circle(ctx, cx, cy, 31, '#fff4dc', '#8a5220', 2);
  // Tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU - Math.PI / 2;
    const r0 = i % 3 === 0 ? 23 : 25.5;
    line(ctx, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * 28, cy + Math.sin(a) * 28, i % 3 === 0 ? '#6e3a18' : '#b88a5a', i % 3 === 0 ? 2.6 : 1.6);
  }
  // Hands: 10:10 on the left, 3:00 on the right.
  const hourAngle = alt('clock-hands') ? 0 : 3.66;
  const minuteAngle = alt('clock-hands') ? -Math.PI / 2 : -0.52;
  // Little brass gear cap behind the hands
  ctx.save();
  ctx.translate(cx, cy - 8);
  ctx.strokeStyle = withAlpha('#d99a4a', 0.65);
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, TAU);
  ctx.stroke();
  ctx.restore();
  line(ctx, cx, cy, cx + Math.cos(hourAngle) * 15, cy + Math.sin(hourAngle) * 15, '#3a2218', 4.2);
  line(ctx, cx, cy, cx + Math.cos(minuteAngle) * 23, cy + Math.sin(minuteAngle) * 23, '#3a2218', 3);
  circle(ctx, cx, cy, 4, '#ffc94d', '#6e3a18', 1.5);
}

function paintShelves(ctx, alt) {
  // Brackets
  for (const bx of [62, 282]) {
    polygon(ctx, [[bx - 6, 192], [bx + 6, 192], [bx + 6, 210], [bx - 2, 206]], '#8a5632');
  }
  for (const bx of [62, 280]) {
    polygon(ctx, [[bx - 6, 284], [bx + 6, 284], [bx + 6, 302], [bx - 2, 298]], '#8a5632');
  }
  // Boards
  fillRoundRect(ctx, 32, 184, 280, 9, 2, '#a8643a');
  fillRoundRect(ctx, 32, 184, 280, 3, 1.5, withAlpha('#ffe0b0', 0.5));
  fillRoundRect(ctx, 32, 276, 280, 9, 2, '#a8643a');
  fillRoundRect(ctx, 32, 276, 280, 3, 1.5, withAlpha('#ffe0b0', 0.5));

  // --- upper shelf ---
  // Honey jar
  fillRoundRect(ctx, 49, 154, 26, 30, 6, linear(ctx, 49, 154, 75, 184, [
    [0, '#ffd66e'],
    [0.5, '#ffb83c'],
    [1, '#d98a1e'],
  ]), '#a86a1c', 1.5);
  fillRect(ctx, 49, 162, 26, 9, withAlpha('#fff4dc', 0.75));
  circle(ctx, 62, 166.5, 2.6, '#e09a2e');
  fillRoundRect(ctx, 51, 148, 22, 8, 3, '#ff7c62', '#b84a3a', 1.2);

  // Jam jar: coral on the left, violet on the right.
  const jam = alt('jam-color') ? '#8a6bff' : '#ff6b5a';
  const jamDark = alt('jam-color') ? '#5a3fc0' : '#c9453c';
  fillRoundRect(ctx, 89, 146, 26, 38, 6, linear(ctx, 89, 146, 115, 184, [
    [0, jam],
    [1, jamDark],
  ]), withAlpha('#5a2a3a', 0.7), 1.5);
  fillRect(ctx, 91, 152, 4, 26, withAlpha('#ffffff', 0.3));
  fillRect(ctx, 92, 164, 20, 11, '#fff4dc');
  circle(ctx, 102, 169.5, 3, jamDark);
  fillRoundRect(ctx, 91, 140, 22, 8, 3, '#ffc94d', '#a86a1c', 1.2);

  // Plate stack: four on the left, three on the right.
  const plates = alt('plate-stack') ? 3 : 4;
  for (let i = 0; i < plates; i++) {
    const y = 184 - (i + 1) * 6;
    const inset = i * 0.8;
    fillRoundRect(ctx, 128 + inset, y, 44 - inset * 2, 5, 2.5, '#fff4dc', '#c9a882', 1.2);
    fillRect(ctx, 134 + inset, y + 1.2, 32 - inset * 2, 1.6, '#6fb8c8');
  }

  // Teapot
  ctx.save();
  ctx.strokeStyle = '#3f8a9a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(184, 163, 10, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(222, 164);
  ctx.quadraticCurveTo(236, 160, 234, 148);
  ctx.stroke();
  ctx.restore();
  circle(ctx, 204, 164, 19, radial(ctx, 198, 157, 2, 204, 164, 20, [
    [0, '#a8e6ee'],
    [0.5, '#5fb8c9'],
    [1, '#35808f'],
  ]), '#2a6472', 1.6);
  for (const [dx, dy] of [[-8, 0], [0, 6], [8, 0], [-2, -8]]) circle(ctx, 204 + dx, 164 + dy, 2.2, withAlpha('#fff4dc', 0.8));
  fillRoundRect(ctx, 195, 142, 18, 6, 3, '#35808f');
  circle(ctx, 204, 139, 4, '#ffc94d', '#a86a1c', 1.2);

  // Potted herb sitting on the shelf (base at y 184)
  drawHerb(ctx, 263, 180);

  // --- lower shelf ---
  // Bowl: teal on the left, coral on the right.
  const bowl = alt('bowl-pattern') ? '#f07a62' : '#4fa8b8';
  const bowlDark = alt('bowl-pattern') ? '#c9563f' : '#35808f';
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(42, 258);
  ctx.quadraticCurveTo(64, 262, 86, 258);
  ctx.quadraticCurveTo(84, 276, 64, 277);
  ctx.quadraticCurveTo(44, 276, 42, 258);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, 42, 258, 86, 276, [
    [0, bowl],
    [1, bowlDark],
  ]);
  ctx.fill();
  ctx.strokeStyle = withAlpha('#4a2a1a', 0.4);
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 3; i++) circle(ctx, 54 + i * 10, 268, 2.2, withAlpha('#fff4dc', 0.85));
  fillRoundRect(ctx, 52, 276, 24, 5, 2, bowlDark);

  // Round scored loaf
  ellipse(ctx, 114, 262, 21, 18, 0, radial(ctx, 108, 254, 3, 114, 262, 22, [
    [0, '#f4bc6c'],
    [0.6, '#d9924a'],
    [1, '#a8662e'],
  ]), '#7a4a20', 1.6);
  for (const dx of [-9, 0, 9]) {
    line(ctx, 114 + dx - 4, 252, 114 + dx + 4, 240 + Math.abs(dx) * 0.4, withAlpha('#7a4a20', 0.7), 2.2);
  }
  // Oval loaf
  ellipse(ctx, 160, 264, 26, 15, 0, linear(ctx, 134, 250, 186, 278, [
    [0, '#f0b060'],
    [0.55, '#cf8a44'],
    [1, '#9c5c2a'],
  ]), '#7a4a20', 1.6);
  for (const dx of [-12, 0, 12]) {
    line(ctx, 160 + dx - 4, 266 - Math.abs(dx) * 0.15, 160 + dx + 3, 255 + Math.abs(dx) * 0.2, withAlpha('#7a4a20', 0.65), 2);
  }
  // Roll basket
  polygon(ctx, [[188, 258], [230, 258], [224, 277], [194, 277]], linear(ctx, 188, 258, 230, 277, [
    [0, '#c9895a'],
    [1, '#8a5632'],
  ]), '#6e3a1c', 1.5);
  line(ctx, 190, 264, 228, 264, withAlpha('#5e3018', 0.5), 1.6);
  line(ctx, 192, 270, 226, 270, withAlpha('#5e3018', 0.5), 1.6);
  circle(ctx, 199, 254, 8.5, '#f0b468', '#a8662e', 1.4);
  circle(ctx, 213, 252, 9, '#f6c078', '#a8662e', 1.4);
  circle(ctx, 222, 256, 7, '#e8a858', '#a8662e', 1.4);
}

function drawHerb(ctx, x, baseY) {
  fillRoundRect(ctx, x - 12, baseY - 12, 24, 6, 2.5, '#c9653f');
  polygon(ctx, [[x - 10, baseY - 6], [x + 10, baseY - 6], [x + 8, baseY + 4], [x - 8, baseY + 4]], '#b0563a');
  for (const [rot, len, c] of [[-2.4, 17, '#4fae7e'], [-1.55, 20, '#6fc48f'], [-0.7, 17, '#4fae7e'], [-2.9, 13, '#3f9a6a'], [-0.25, 13, '#3f9a6a']]) {
    leaf(ctx, x, baseY - 13, len, 5, rot, c);
  }
}

function leaf(ctx, x, y, len, wid, rot, fill) {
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
  ctx.restore();
}

// ---- counter, cakes, kettle, tray ---------------------------------------------------

function paintCounter(ctx) {
  // Top slab
  fillRect(ctx, 0, 416, 606, 26, linear(ctx, 0, 416, 0, 442, [
    [0, '#eab274'],
    [0.45, '#d89a5a'],
    [1, '#b87840'],
  ]));
  fillRect(ctx, 0, 416, 606, 3, withAlpha('#fff0d0', 0.55));
  fillRect(ctx, 0, 438, 606, 5, '#8a5632');
  // Front panel
  fillRect(ctx, 0, 443, 606, 105, linear(ctx, 0, 443, 0, 548, [
    [0, '#c0814c'],
    [0.5, '#a86a3c'],
    [1, '#7e4a2a'],
  ]));
  // Planks and inset panels
  ctx.save();
  ctx.strokeStyle = withAlpha('#5e3018', 0.45);
  ctx.lineWidth = 2.5;
  for (const x of [74, 220, 336, 480, 590]) {
    ctx.beginPath();
    ctx.moveTo(x, 444);
    ctx.lineTo(x, 548);
    ctx.stroke();
  }
  ctx.strokeStyle = withAlpha('#f0c890', 0.3);
  ctx.lineWidth = 1.6;
  for (const [x, w] of [[92, 108], [236, 84], [352, 110], [496, 78]]) {
    ctx.strokeRect(x, 458, w, 74);
  }
  ctx.restore();
  // Grain streaks
  const rnd = createRandom(303);
  for (let i = 0; i < 16; i++) {
    const x = 12 + rnd() * 580;
    const y = 450 + rnd() * 88;
    line(ctx, x, y, x + 14 + rnd() * 26, y + (rnd() - 0.5) * 3, withAlpha('#5e3018', 0.2), 1.4);
  }
}

function paintCounterItems(ctx, alt, t) {
  // soft contact shadows
  for (const [x, rx] of [[110, 68], [262, 42], [372, 36], [540, 48]]) {
    ellipse(ctx, x, 433, rx, 7, 0, withAlpha('#5a2a14', 0.25));
  }
  drawCakeDome(ctx, alt, t);
  drawCupcakeStand(ctx, alt);
  drawKettle(ctx, t);
  drawCroissantTray(ctx);
}

function drawCakeDome(ctx, alt, t) {
  // Plate
  ellipse(ctx, 110, 432, 72, 10, 0, '#f4e6d2', '#b89a78', 2);
  ellipse(ctx, 110, 430, 64, 7, 0, '#fff8ea');

  // Cake tiers
  const tier = (x, y, w, h, fill, dark, top = '#fff8ec') => {
    fillRoundRect(ctx, x, y, w, h, 6, linear(ctx, x, y, x + w, y + h, [
      [0, fill],
      [1, dark],
    ]), withAlpha('#7a3a2a', 0.35), 1.4);
    // icing drips along the top edge
    fillRoundRect(ctx, x, y, w, 6, 3, top);
    for (let i = 0; i < 4; i++) {
      const dx = x + 8 + i * ((w - 16) / 3);
      const dh = 5 + ((i * 5 + w) % 7);
      fillRoundRect(ctx, dx - 3, y + 3, 6, dh, 3, top);
    }
  };
  // Bottom tier: blush with cream icing
  tier(77, 404, 66, 27, '#ffd0d8', '#e8a0b0');
  // Middle tier: strawberry on the left, chocolate on the right
  if (alt('cake-tier-color')) tier(85, 384, 50, 23, '#8a5438', '#5e3222', '#f0c89a');
  else tier(85, 384, 50, 23, '#ff8fb1', '#e0688e', '#ffe2ea');
  // Top tier
  tier(93, 368, 34, 19, '#fff1dc', '#e8cfa8');
  // Cherries
  for (const [cx, cy] of [[98, 365], [110, 362], [122, 365]]) {
    line(ctx, cx, cy - 2, cx + 3, cy - 9, '#3f7a4a', 1.6);
    circle(ctx, cx, cy, 4.2, radial(ctx, cx - 1.4, cy - 1.4, 0.5, cx, cy, 4.6, [
      [0, '#ff8a90'],
      [0.6, '#e8455a'],
      [1, '#b82a40'],
    ]));
  }

  // Glass dome
  ctx.save();
  ctx.beginPath();
  ctx.arc(110, 432, 76, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = linear(ctx, 34, 356, 186, 432, [
    [0, withAlpha('#ffffff', 0.3)],
    [0.45, withAlpha('#ffffff', 0.06)],
    [1, withAlpha('#fff4e0', 0.16)],
  ]);
  ctx.fill();
  ctx.strokeStyle = withAlpha('#8a5a3a', 0.65);
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = withAlpha('#ffffff', 0.75);
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(110, 432, 66, Math.PI * 1.12, Math.PI * 1.38);
  ctx.stroke();
  ctx.restore();
  // Knob
  circle(ctx, 110, 352, 5.5, radial(ctx, 108, 350, 1, 110, 352, 6, [
    [0, '#ffe6a8'],
    [1, '#c98a34'],
  ]), '#8a5a20', 1.4);
}

function drawCupcake(ctx, x, baseY, frosting, frostingDark) {
  // Wrapper
  polygon(ctx, [[x - 9, baseY - 11], [x + 9, baseY - 11], [x + 7, baseY], [x - 7, baseY]], '#ff7c62', '#b84a3a', 1.2);
  line(ctx, x - 4, baseY - 10, x - 3, baseY - 1, withAlpha('#fff4dc', 0.6), 1.4);
  line(ctx, x + 2, baseY - 10, x + 1.5, baseY - 1, withAlpha('#fff4dc', 0.6), 1.4);
  // Frosting swirl
  circle(ctx, x, baseY - 15, 10, frosting, frostingDark, 1.2);
  circle(ctx, x, baseY - 21, 7, frosting, frostingDark, 1.2);
  circle(ctx, x, baseY - 26, 4.2, frosting, frostingDark, 1.2);
  circle(ctx, x, baseY - 32, 2.6, '#e8455a');
  circle(ctx, x - 1, baseY - 33, 0.9, withAlpha('#ffffff', 0.7));
}

function drawCupcakeStand(ctx, alt) {
  // Base and stem
  ellipse(ctx, 262, 432, 28, 6, 0, '#f4e6d2', '#b89a78', 1.8);
  fillRoundRect(ctx, 258, 404, 8, 26, 3, '#d8c4a8', '#a88a68', 1.2);
  // Top tier plate + cupcake
  ellipse(ctx, 262, 384, 27, 6, 0, '#fff8ea', '#b89a78', 1.8);
  drawCupcake(ctx, 262, 382, '#ffd0de', '#d888a8');
  // Bottom tier plate + cupcakes
  ellipse(ctx, 262, 404, 40, 7, 0, '#fff8ea', '#b89a78', 1.8);
  drawCupcake(ctx, 238, 402, '#fff1dc', '#d8b888');
  if (!alt('cupcake-missing')) drawCupcake(ctx, 286, 402, '#8a5a3a', '#5e3a22');
  // Plate rims
  ellipse(ctx, 262, 404, 40, 7, 0, null, withAlpha('#8a5a3a', 0.5), 1.6);
}

function drawKettle(ctx, t) {
  // Spout
  ctx.save();
  ctx.strokeStyle = '#2f7f8e';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(348, 408);
  ctx.quadraticCurveTo(332, 400, 332, 378);
  ctx.stroke();
  ctx.strokeStyle = '#5fc0cc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(346, 404);
  ctx.quadraticCurveTo(336, 396, 335, 380);
  ctx.stroke();
  ctx.restore();
  // Handle
  ctx.save();
  ctx.strokeStyle = '#b8762e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(354, 378);
  ctx.quadraticCurveTo(372, 344, 392, 378);
  ctx.stroke();
  ctx.restore();
  // Body
  ellipse(ctx, 372, 402, 31, 30, 0, radial(ctx, 362, 390, 3, 374, 404, 34, [
    [0, '#a8ecf2'],
    [0.45, '#4fa8b8'],
    [1, '#24606e'],
  ]), '#1f4a56', 2);
  // Enamel dots
  for (const [dx, dy] of [[-12, -4], [2, -10], [12, 2], [-4, 10], [8, 14], [-14, 12]]) {
    circle(ctx, 372 + dx, 402 + dy, 2.4, withAlpha('#fff4dc', 0.8));
  }
  // Lid and knob
  fillRoundRect(ctx, 354, 368, 36, 9, 4, '#2f7f8e', '#1f4a56', 1.5);
  circle(ctx, 372, 363, 5.5, '#ffc94d', '#a86a1c', 1.4);
  // Steam wisps
  for (const [dx, len, ph] of [[-10, 34, 0], [-22, 26, 1.8]]) {
    ctx.save();
    ctx.strokeStyle = withAlpha('#ffffff', 0.5);
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(334 + dx * 0.2, 366);
    ctx.bezierCurveTo(326 + dx + Math.sin(t * 1.6 + ph) * 3, 352, 344 + dx, 342, 332 + dx + Math.sin(t * 1.6 + ph), 366 - len);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCroissantTray(ctx) {
  fillRoundRect(ctx, 494, 418, 96, 18, 8, '#fff1dc', '#c9a882', 2);
  fillRoundRect(ctx, 500, 421, 84, 11, 5, withAlpha('#e8d0b0', 0.7));
  for (const [cx, cy, s] of [[518, 414, 1], [542, 412, 1.08], [566, 414, 1]]) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.strokeStyle = '#b86a2e';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 6, 13, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.strokeStyle = '#f0b25c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 6, 13, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    for (const a of [-0.35, 0, 0.35]) {
      line(ctx, Math.sin(a) * 12, 6 - Math.cos(a) * 12 - 4, Math.sin(a) * 14, 6 - Math.cos(a) * 14 - 1, withAlpha('#8a4a1e', 0.55), 1.4);
    }
    ctx.restore();
  }
}

// ---- counter front: towel, mouse ----------------------------------------------------

function paintCounterFront(ctx, alt, t) {
  // Hanging striped towel
  ctx.save();
  ctx.translate(172, 448);
  const swing = Math.sin(t * 0.8) * 0.015;
  ctx.rotate(swing);
  circle(ctx, 0, 0, 4, '#ffc94d', '#8a5a20', 1.4);
  ctx.beginPath();
  ctx.moveTo(-20, 4);
  ctx.lineTo(20, 4);
  ctx.lineTo(21, 62);
  ctx.quadraticCurveTo(12, 68, 4, 62);
  ctx.quadraticCurveTo(-4, 56, -12, 62);
  ctx.quadraticCurveTo(-17, 66, -21, 62);
  ctx.closePath();
  ctx.fillStyle = '#fff1dc';
  ctx.fill();
  ctx.strokeStyle = '#c9a882';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  for (let i = 0; i < 5; i++) {
    fillRect(ctx, -20 + i * 9.5, 0, 4.6, 70, '#ff7c62');
  }
  fillRect(ctx, -22, 14, 44, 4, withAlpha('#ffc94d', 0.9));
  fillRect(ctx, -22, 48, 44, 4, withAlpha('#ffc94d', 0.9));
  ctx.restore();
  ctx.restore();

  // Little grey mouse holding a cookie: present on the left, gone on the right.
  if (!alt('mouse-missing')) drawMouse(ctx, 430, 486, t);
}

function drawMouse(ctx, x, y, t) {
  const grey = '#8f98bd';
  const greyDark = '#6a739a';
  const pink = '#ff9db0';
  // Tail
  ctx.save();
  ctx.strokeStyle = greyDark;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 8);
  ctx.bezierCurveTo(x - 30, y + 12, x - 36, y - 2, x - 28, y - 8);
  ctx.stroke();
  ctx.restore();
  // Shadow
  ellipse(ctx, x + 2, y + 13, 22, 5, 0, withAlpha('#3a1a10', 0.3));
  // Body
  ellipse(ctx, x, y + 4, 17, 12, -0.08, grey);
  ellipse(ctx, x + 2, y + 8, 11, 6, -0.08, '#c8d0ea');
  // Feet
  ellipse(ctx, x - 4, y + 15, 6, 2.8, 0, pink);
  ellipse(ctx, x + 9, y + 15, 6, 2.8, 0, pink);
  // Head
  circle(ctx, x + 16, y - 2, 10, grey);
  // Ears
  circle(ctx, x + 10, y - 11, 5.5, grey, greyDark, 1.2);
  circle(ctx, x + 21, y - 11, 5.5, grey, greyDark, 1.2);
  circle(ctx, x + 10, y - 11, 3, pink);
  circle(ctx, x + 21, y - 11, 3, pink);
  // Face
  ellipse(ctx, x + 22, y, 5, 3.8, 0, '#d8def2');
  circle(ctx, x + 27, y - 0.5, 1.9, '#e0687a');
  circle(ctx, x + 16, y - 4, 1.5, '#22182e');
  circle(ctx, x + 16.5, y - 4.5, 0.5, '#ffffff');
  line(ctx, x + 24, y + 1.5, x + 32, y - 1, withAlpha('#3a2a4a', 0.6), 1);
  line(ctx, x + 24, y + 2.5, x + 32, y + 4, withAlpha('#3a2a4a', 0.6), 1);
  // Cookie held in little paws
  const bite = 0.08 * Math.sin(t * 2.4);
  circle(ctx, x + 27, y + 7 + bite, 6, radial(ctx, x + 25, y + 5, 0.5, x + 27, y + 7, 6.5, [
    [0, '#f6cc80'],
    [1, '#c98a4a'],
  ]), '#8a5a2a', 1.2);
  circle(ctx, x + 25, y + 6, 1.2, '#6e3a1c');
  circle(ctx, x + 29, y + 9, 1.1, '#6e3a1c');
  circle(ctx, x + 29, y + 5, 1, '#6e3a1c');
  // Paws
  ellipse(ctx, x + 22, y + 8, 3.6, 2.4, 0, '#d8def2');
  ellipse(ctx, x + 31, y + 10, 3.4, 2.2, 0, '#d8def2');
  // Little chef hat? A crumb on its head
  circle(ctx, x + 11, y - 4, 1.2, withAlpha('#f6cc80', 0.9));
  void lerp;
  void TAU;
}
