// scene-lantern-ferry.js — Scene 1, "Lantern Ferry" (Gentle, 8 differences).
// A dusk river harbour: a lantern-hung ferry drifts past a pagoda hill while a cat
// watches from the jetty. `alt(id)` switches a spot to its altered version (right panel).

import {
  TAU,
  circle,
  clamp,
  createRandom,
  drawBird,
  drawCloud,
  drawFlower,
  drawGrain,
  drawLantern,
  drawText,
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

export const lanternFerry = {
  id: 'lantern-ferry',
  index: 0,
  title: 'Lantern Ferry',
  blurb: 'Ferry lights on a quiet river',
  difficulty: 'Gentle',
  timeLimit: 110,
  seed: 11,
  diffs: [
    { id: 'moon-full', x: 482, y: 80, r: 40 },
    { id: 'star-sparkle', x: 86, y: 64, r: 32 },
    { id: 'bird-missing', x: 416, y: 128, r: 30 },
    { id: 'pagoda-window', x: 482, y: 217, r: 26 },
    { id: 'flag-mint', x: 344, y: 304, r: 26 },
    { id: 'lantern-extra', x: 334, y: 358, r: 28 },
    { id: 'cat-slate', x: 116, y: 436, r: 38 },
    { id: 'lotus-missing', x: 240, y: 506, r: 30 },
  ],
  paint(ctx, alt, t = 0) {
    paintSky(ctx, alt);
    paintHills(ctx, alt, t);
    paintRiver(ctx, alt, t);
    paintFerry(ctx, alt, t);
    paintJetty(ctx, alt, t);
    paintReeds(ctx, t);
    drawGrain(ctx, 0, 0, 606, 548, 0.05);
    drawVignette(ctx, 0, 0, 606, 548, '#120a2e', 0.3);
  },
};

// ---- sky, moon, clouds --------------------------------------------------------------

const SKY_STARS = (() => {
  const rnd = createRandom(101);
  const list = [];
  for (let i = 0; i < 30; i++) {
    const x = 14 + rnd() * 578;
    const y = 10 + rnd() * 140;
    if (Math.hypot(x - 482, y - 80) < 52 || Math.hypot(x - 86, y - 64) < 36) continue;
    list.push({ x, y, r: 0.7 + rnd() * 1.3, a: 0.3 + rnd() * 0.55 });
  }
  return list;
})();

function paintSky(ctx, alt) {
  fillRect(ctx, 0, 0, 606, 334, linear(ctx, 0, 0, 0, 330, [
    [0, '#171243'],
    [0.4, '#3f2468'],
    [0.72, '#a03e6c'],
    [0.9, '#f07a62'],
    [1, '#ffb46e'],
  ]));

  for (const s of SKY_STARS) {
    circle(ctx, s.x, s.y, s.r, withAlpha('#fff1d6', s.a));
  }

  // The special sparkle star: bright on the left, dulled on the right.
  if (alt('star-sparkle')) {
    circle(ctx, 86, 64, 2.2, withAlpha('#fff1d6', 0.4));
  } else {
    glow(ctx, 86, 64, 22, '#ffe6a8', 0.35);
    sparkle(ctx, 86, 64, 13, '#fff4dc', 1, 0.2);
    circle(ctx, 86, 64, 2.4, '#fffdf2');
  }

  // Moon: a crescent on the left, a full disc on the right.
  glow(ctx, 482, 80, 72, '#ffe2a6', 0.3);
  circle(ctx, 482, 80, 27, radial(ctx, 474, 72, 3, 482, 80, 28, [
    [0, '#fffbe8'],
    [0.7, '#ffeec2'],
    [1, '#ffd98f'],
  ]));
  if (!alt('moon-full')) {
    circle(ctx, 494, 72, 23, '#2b1f5c');
  } else {
    circle(ctx, 473, 70, 5, withAlpha('#e8c684', 0.5));
    circle(ctx, 489, 90, 7, withAlpha('#e8c684', 0.4));
    circle(ctx, 471, 88, 3.5, withAlpha('#e8c684', 0.45));
  }

  // Setting sun behind the hills.
  glowEllipse(ctx, 185, 318, 150, 96, '#ffb066', 0.65);
  circle(ctx, 185, 312, 30, '#ffe2a0');

  // Clouds warmed from below.
  drawCloud(ctx, 128, 214, 128, withAlpha('#ff9d84', 0.55));
  drawCloud(ctx, 128, 209, 100, withAlpha('#ffc78f', 0.4));
  drawCloud(ctx, 366, 178, 96, withAlpha('#e87a88', 0.5));
  drawCloud(ctx, 372, 173, 70, withAlpha('#ffb98c', 0.42));
  drawCloud(ctx, 540, 236, 112, withAlpha('#ff9d84', 0.5));
  drawCloud(ctx, 248, 236, 74, withAlpha('#ffc78f', 0.36));
  drawCloud(ctx, 40, 172, 70, withAlpha('#b05a8c', 0.4));
}

// ---- hills, pagoda, birds -----------------------------------------------------------

function roofShape(ctx, x, y, halfW) {
  ctx.beginPath();
  ctx.moveTo(x - halfW, y + 5);
  ctx.quadraticCurveTo(x - halfW * 0.55, y - 1, x - 9, y - 8);
  ctx.lineTo(x + 9, y - 8);
  ctx.quadraticCurveTo(x + halfW * 0.55, y - 1, x + halfW, y + 5);
  ctx.quadraticCurveTo(x + halfW * 0.72, y + 3, x + halfW * 0.7, y + 5);
  ctx.lineTo(x - halfW * 0.7, y + 5);
  ctx.quadraticCurveTo(x - halfW * 0.72, y + 3, x - halfW, y + 5);
  ctx.closePath();
  ctx.fillStyle = '#271549';
  ctx.fill();
}

function paintHills(ctx, alt, t) {
  // Far hill on the left, sloping into the water.
  polygon(ctx, [[0, 334], [0, 306], [40, 298], [96, 303], [150, 314], [214, 322], [262, 334]], '#3c2264');
  // Higher hill on the right carrying the pagoda.
  ctx.beginPath();
  ctx.moveTo(258, 334);
  ctx.quadraticCurveTo(330, 306, 392, 276);
  ctx.quadraticCurveTo(446, 252, 486, 252);
  ctx.quadraticCurveTo(540, 254, 574, 270);
  ctx.quadraticCurveTo(592, 276, 606, 272);
  ctx.lineTo(606, 334);
  ctx.closePath();
  ctx.fillStyle = '#35205e';
  ctx.fill();

  // A soft rim of sunset light along the hill crest.
  ctx.save();
  ctx.strokeStyle = withAlpha('#ffb46e', 0.28);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(392, 276);
  ctx.quadraticCurveTo(446, 252, 486, 252);
  ctx.quadraticCurveTo(540, 254, 574, 270);
  ctx.stroke();
  ctx.restore();

  drawPagoda(ctx, 482, alt);

  // Three gulls; the middle one is missing on the right.
  drawBird(ctx, 380, 150, 12, '#221540', t * 2.2);
  if (!alt('bird-missing')) drawBird(ctx, 416, 128, 10, '#221540', t * 2.2 + 1.1);
  drawBird(ctx, 452, 160, 9, '#221540', t * 2.2 + 2.4);
}

function drawPagoda(ctx, x, alt) {
  const ink = '#251446';
  // Spire
  line(ctx, x, 186, x, 170, ink, 3);
  circle(ctx, x, 168, 3.2, ink);
  // Uppermost roof + body
  roofShape(ctx, x, 190, 26);
  fillRect(ctx, x - 13, 192, 26, 18, ink);
  // Middle roof + body
  roofShape(ctx, x, 212, 34);
  fillRect(ctx, x - 19, 214, 38, 20, ink);
  // Lower roof + base
  roofShape(ctx, x, 234, 44);
  fillRect(ctx, x - 25, 236, 50, 20, ink);
  fillRect(ctx, x - 31, 252, 62, 5, '#1f113d');

  // Warm glow from the lit windows.
  glow(ctx, x - 14, 244, 16, '#ffcf6b', 0.35);
  glow(ctx, x + 14, 244, 16, '#ffcf6b', 0.35);
  fillRoundRect(ctx, x - 18, 240, 7, 10, 2, '#ffd676');
  fillRoundRect(ctx, x + 11, 240, 7, 10, 2, '#ffd676');

  // Middle window: dark on the left, glowing on the right.
  const lit = !!alt('pagoda-window');
  if (lit) {
    glow(ctx, x, 219, 18, '#ffcf6b', 0.5);
    fillRoundRect(ctx, x - 4.5, 214, 9, 11, 2, '#ffe08a');
  } else {
    fillRoundRect(ctx, x - 4.5, 214, 9, 11, 2, '#170d33');
  }
}

// ---- river --------------------------------------------------------------------------

function paintRiver(ctx, alt, t) {
  fillRect(ctx, 0, 332, 606, 216, linear(ctx, 0, 332, 0, 548, [
    [0, '#8a4878'],
    [0.28, '#4b2a72'],
    [0.62, '#231d5a'],
    [1, '#131140'],
  ]));

  // Horizon seam.
  line(ctx, 0, 334, 606, 334, withAlpha('#ffc78f', 0.35), 1.5);

  // Sunset reflection: broken warm bars under the sun.
  for (let i = 0; i < 9; i++) {
    const y = 342 + i * 10;
    const w = lerp(96, 26, i / 8) + Math.sin(t * 1.6 + i * 1.3) * 5;
    fillRoundRect(ctx, 185 - w / 2 + Math.sin(t * 1.1 + i) * 4, y, w, 4.5, 2.2, withAlpha('#ffd08a', 0.5 - i * 0.045));
  }

  // Long ripples across the water.
  const rnd = createRandom(211);
  for (let i = 0; i < 26; i++) {
    const y = 344 + rnd() * 190;
    const x = 20 + rnd() * 560;
    const w = 18 + rnd() * 52;
    const a = 0.06 + rnd() * 0.1;
    fillRoundRect(ctx, x - w / 2, y, w, 2.2, 1.1, withAlpha(i % 3 === 0 ? '#ffb98c' : '#9fd8ff', a));
  }

  // Reflected pagoda and hill shimmer on the right.
  ctx.save();
  ctx.globalAlpha = 0.22;
  polygon(ctx, [[420, 336], [470, 336], [486, 392], [452, 386], [436, 404], [414, 366]], '#1a1147');
  ctx.restore();
}

// ---- ferry --------------------------------------------------------------------------

function paintFerry(ctx, alt, t) {
  const bob = Math.sin(t * 1.4) * 1.4;

  // Reflection of hull and lantern glow in the water.
  ctx.save();
  ctx.globalAlpha = 0.34;
  ellipse(ctx, 316, 438, 106, 26, 0, '#0e0b30');
  ctx.restore();
  glowEllipse(ctx, 258, 434, 24, 34, '#ffb454', 0.24);
  glowEllipse(ctx, 310, 436, 22, 32, '#ffd166', 0.22);
  glowEllipse(ctx, 358, 434, 22, 30, '#ff8f6b', 0.2);
  glowEllipse(ctx, 334, 440, 16, 26, '#ffd166', alt('lantern-extra') ? 0.2 : 0);

  ctx.save();
  ctx.translate(0, bob);

  // Hull
  ctx.beginPath();
  ctx.moveTo(194, 390);
  ctx.quadraticCurveTo(206, 416, 246, 423);
  ctx.lineTo(388, 423);
  ctx.quadraticCurveTo(426, 418, 448, 380);
  ctx.quadraticCurveTo(434, 396, 404, 397);
  ctx.lineTo(228, 397);
  ctx.quadraticCurveTo(206, 397, 194, 390);
  ctx.closePath();
  ctx.fillStyle = '#2a1a40';
  ctx.fill();
  ctx.strokeStyle = withAlpha('#ffb454', 0.55);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(198, 393);
  ctx.quadraticCurveTo(212, 398, 228, 398);
  ctx.lineTo(404, 398);
  ctx.quadraticCurveTo(430, 397, 444, 384);
  ctx.stroke();
  // Painted coral stripe along the hull.
  ctx.strokeStyle = '#ff7c62';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(232, 412);
  ctx.quadraticCurveTo(316, 418, 404, 410);
  ctx.stroke();

  // Canopy posts
  for (const px of [238, 286, 334, 382]) {
    line(ctx, px, 398, px, 342, '#3c2348', 4.5);
  }

  // Warm interior glow between the posts
  glowEllipse(ctx, 310, 372, 78, 34, '#ffb454', 0.2);

  // Canopy roof
  ctx.beginPath();
  ctx.moveTo(222, 344);
  ctx.quadraticCurveTo(250, 330, 278, 322);
  ctx.lineTo(342, 322);
  ctx.quadraticCurveTo(370, 330, 398, 344);
  ctx.quadraticCurveTo(360, 348, 310, 348);
  ctx.quadraticCurveTo(260, 348, 222, 344);
  ctx.closePath();
  ctx.fillStyle = '#3d2254';
  ctx.fill();
  ctx.strokeStyle = withAlpha('#ffb454', 0.5);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(226, 342);
  ctx.quadraticCurveTo(252, 330, 278, 323);
  ctx.stroke();
  // Coral scallop trim under the eaves
  for (let i = 0; i < 7; i++) {
    const sx = 240 + i * 23.5;
    ctx.beginPath();
    ctx.arc(sx, 346, 7, 0, Math.PI);
    ctx.fillStyle = i % 2 === 0 ? '#ff7c62' : '#ffc94d';
    ctx.fill();
  }
  // Ridge beam
  line(ctx, 278, 322, 342, 322, '#ffc94d', 2.5);

  // Flag pole + pennant: coral on the left, mint on the right.
  line(ctx, 330, 322, 330, 294, '#2a1a40', 3);
  circle(ctx, 330, 293, 3, '#ffc94d');
  ctx.beginPath();
  ctx.moveTo(330, 296);
  ctx.quadraticCurveTo(346, 294, 361, 303);
  ctx.quadraticCurveTo(345, 308, 330, 311);
  ctx.closePath();
  ctx.fillStyle = alt('flag-mint') ? '#5fe3b4' : '#ff6b5a';
  ctx.fill();
  ctx.strokeStyle = withAlpha('#2a1a40', 0.35);
  ctx.lineWidth = 1;
  ctx.stroke();

  // Hanging lanterns: three on the left, four on the right.
  drawLantern(ctx, 258, 361, 12, '#ffb454', t + 0.4, { cord: 5, tassel: 6, glowAlpha: 0.45 });
  drawLantern(ctx, 310, 361, 12, '#ffd166', t + 1.7, { cord: 5, tassel: 6, glowAlpha: 0.45 });
  if (alt('lantern-extra')) {
    drawLantern(ctx, 334, 361, 9.5, '#ff8f6b', t + 2.6, { cord: 5, tassel: 5, glowAlpha: 0.42 });
  }
  drawLantern(ctx, 358, 361, 12, '#ff8f6b', t + 3.1, { cord: 5, tassel: 6, glowAlpha: 0.45 });

  // Bow lantern at the upturned prow
  drawLantern(ctx, 441, 372, 7, '#ffd166', t + 0.9, { cord: 0, tassel: 4, glowAlpha: 0.4 });

  ctx.restore();
}

// ---- jetty, cat, lotus --------------------------------------------------------------

function paintJetty(ctx, alt, t) {
  // Deck surface
  polygon(ctx, [[0, 452], [196, 464], [196, 548], [0, 548]], linear(ctx, 0, 452, 0, 548, [
    [0, '#6a3f3c'],
    [0.5, '#4c2a36'],
    [1, '#331c2f'],
  ]));
  // Warm rim light along the top edge
  line(ctx, 0, 452, 196, 464, withAlpha('#ffb07a', 0.6), 2.5);
  // Planks
  for (const [xTop, xBottom] of [[22, 8], [56, 46], [90, 86], [124, 126], [158, 168], [188, 200]]) {
    line(ctx, xTop, 455 + (xTop / 196) * 9, xBottom, 548, withAlpha('#241328', 0.6), 2.2);
  }
  line(ctx, 0, 502, 196, 512, withAlpha('#241328', 0.45), 2.5);

  // Rope coil on the deck
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 50, 486 - i * 4, 16 - i * 2.5, 6 - i, 0, null, '#c99a6b', 2.4);
  }

  // Post B (shorter, further back) with its lantern
  line(ctx, 172, 464, 172, 372, '#2f1a2e', 8);
  line(ctx, 175, 464, 175, 374, withAlpha('#ff9a6b', 0.5), 2);
  line(ctx, 172, 378, 138, 378, '#2f1a2e', 5);
  drawLantern(ctx, 138, 397, 11, '#ff8fb1', t + 1.2, { cord: 5, tassel: 6, glowAlpha: 0.42 });

  // Post A (tall, near) with a big lantern
  line(ctx, 34, 456, 34, 326, '#2f1a2e', 10);
  line(ctx, 38, 456, 38, 328, withAlpha('#ff9a6b', 0.55), 2.5);
  line(ctx, 34, 331, 72, 331, '#2f1a2e', 6);
  drawLantern(ctx, 72, 354, 16, '#ffb454', t + 0.2, { cord: 6, tassel: 8, glowAlpha: 0.5 });

  drawCat(ctx, alt);
  drawLotus(ctx, alt, t);
}

function drawCat(ctx, alt) {
  const slate = !!alt('cat-slate');
  const coat = slate ? '#7c88c8' : '#f2a25c';
  const light = slate ? '#aeb8e8' : '#ffd08a';
  const dark = slate ? '#5a65a4' : '#c97a3e';
  const chest = slate ? '#e2e7ff' : '#fff1d6';

  // Tail curling up behind
  ctx.save();
  ctx.strokeStyle = coat;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(124, 453);
  ctx.quadraticCurveTo(141, 449, 137, 429);
  ctx.stroke();
  ctx.restore();

  // Haunch, body, chest
  ellipse(ctx, 114, 447, 16, 12.5, 0, coat);
  ellipse(ctx, 109, 433, 10.5, 15, -0.1, coat);
  ellipse(ctx, 105, 438, 5.5, 9, -0.1, chest);

  // Head and ears
  circle(ctx, 104, 414, 11, coat);
  polygon(ctx, [[97, 407], [94, 395], [103, 402]], coat);
  polygon(ctx, [[105, 402], [112, 395], [112, 408]], coat);
  polygon(ctx, [[97.5, 405], [95.8, 398.5], [101, 402]], dark);
  polygon(ctx, [[106, 402], [111, 398], [110.5, 406]], dark);
  // Muzzle patch, eyes, nose, whiskers
  ellipse(ctx, 101, 419, 5.5, 4, 0, chest);
  circle(ctx, 100, 413, 1.6, '#2a1a35');
  circle(ctx, 109, 413, 1.6, '#2a1a35');
  circle(ctx, 100.6, 412.5, 0.5, '#fff4dc');
  circle(ctx, 109.6, 412.5, 0.5, '#fff4dc');
  polygon(ctx, [[103, 417], [106, 417], [104.5, 419]], '#e0687a');
  line(ctx, 99, 418, 89, 415, withAlpha('#fff4dc', 0.55), 1);
  line(ctx, 99, 420, 89, 421, withAlpha('#fff4dc', 0.55), 1);
  line(ctx, 110, 418, 120, 415, withAlpha('#fff4dc', 0.55), 1);
  line(ctx, 110, 420, 120, 422, withAlpha('#fff4dc', 0.55), 1);
  // Front paws
  ellipse(ctx, 104, 456, 9, 4, 0, light);
}

function drawLotus(ctx, alt, t) {
  // Lily pads
  const pads = [[208, 514, 16], [262, 500, 13], [288, 522, 11], [226, 532, 9], [274, 534, 8]];
  for (const [x, y, r] of pads) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.4 + x * 0.01);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0.28, TAU - 0.28);
    ctx.lineTo(0, 0);
    ctx.closePath();
    ctx.fillStyle = '#1f5a55';
    ctx.fill();
    ctx.strokeStyle = withAlpha('#63b89c', 0.4);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }
  if (!alt('lotus-missing')) {
    glowEllipse(ctx, 240, 508, 24, 12, '#ff8fb1', 0.22);
    drawFlower(ctx, 240, 507, 13, 8, '#ff9dba', '#ffd166', 0.35, withAlpha('#d85a82', 0.6));
    drawFlower(ctx, 240, 507, 7, 6, '#ffd0de', '#ffc94d', 0.9);
  } else {
    // Only a closed bud remains on the right.
    ellipse(ctx, 240, 508, 4.5, 9, 0.2, '#3f8a7a');
  }
}

// ---- reeds and fireflies ------------------------------------------------------------

function paintReeds(ctx, t) {
  const stalks = [
    [560, 548, 548, 392, 0.16],
    [572, 548, 562, 362, 0.1],
    [584, 548, 582, 398, 0.05],
    [596, 548, 604, 372, 0.02],
    [546, 548, 530, 420, 0.2],
  ];
  for (const [x0, y0, x1, y1, lean] of stalks) {
    const sway = Math.sin(t * 1.3 + x0) * 3;
    ctx.save();
    ctx.strokeStyle = '#24534f';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(x0 + lean * 60, (y0 + y1) / 2, x1 + sway, y1);
    ctx.stroke();
    // Cattail head
    ellipse(ctx, x1 + sway, y1 + 8, 4, 13, lean * 0.9, '#4a2a3e');
    ctx.restore();
  }
  // A few blade leaves
  for (const [x, tipX, tipY] of [[552, 520, 450], [590, 606, 440], [566, 588, 468]]) {
    ctx.save();
    ctx.strokeStyle = '#2f6b5c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 548);
    ctx.quadraticCurveTo((x + tipX) / 2, 500, tipX, tipY);
    ctx.stroke();
    ctx.restore();
  }

  // Fireflies (identical in both panels; they only glow).
  for (const [x, y, ph] of [[448, 438, 0], [520, 372, 2.1], [506, 470, 4.2], [66, 330, 1.2]]) {
    glow(ctx, x, y, 11, '#ffe08a', 0.25 + 0.15 * Math.sin(t * 2 + ph));
    circle(ctx, x, y, 1.8, withAlpha('#fff2c2', 0.8));
  }
  // Tiny painter's signature star in the corner (always present in both panels).
  drawText(ctx, 'OW', 588, 540, { font: '600 9px sans-serif', fill: withAlpha('#fff4dc', 0.28), align: 'right', letterSpacing: 2 });
}

// keep unused import guard for future edits
void clamp;
