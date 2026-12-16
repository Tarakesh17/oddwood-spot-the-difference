// scene-starfall-observatory.js — Scene 4, "Starfall Observatory" (Tricky, 11 differences).
// A mountaintop observatory and snowbound cabin beneath a drifting galaxy, with a fox
// waiting on a rock. `alt(id)` switches each spot to its altered version.

import {
  TAU,
  circle,
  createRandom,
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
  pineTree,
  polygon,
  radial,
  sparkle,
  withAlpha,
} from './toolkit.js';

export const starfallObservatory = {
  id: 'starfall-observatory',
  index: 3,
  title: 'Starfall Observatory',
  blurb: 'Midnight watch on the peak',
  difficulty: 'Tricky',
  timeLimit: 95,
  seed: 53,
  diffs: [
    { id: 'moon-star', x: 102, y: 86, r: 36 },
    { id: 'shooting-star', x: 472, y: 108, r: 40 },
    { id: 'constellation-extra', x: 382, y: 158, r: 34 },
    { id: 'planet-ring', x: 556, y: 84, r: 30 },
    { id: 'dome-emblem', x: 126, y: 334, r: 26 },
    { id: 'telescope-lens', x: 210, y: 286, r: 28 },
    { id: 'weather-vane', x: 468, y: 310, r: 28 },
    { id: 'smoke-extra', x: 534, y: 266, r: 26 },
    { id: 'cabin-window-panes', x: 456, y: 412, r: 30 },
    { id: 'path-lantern', x: 434, y: 482, r: 28 },
    { id: 'fox-scarf', x: 288, y: 464, r: 32 },
  ],
  paint(ctx, alt, t = 0) {
    paintSky(ctx, alt, t);
    paintMountains(ctx);
    paintGround(ctx, t);
    paintTrees(ctx, t);
    paintObservatory(ctx, alt);
    paintCabin(ctx, alt, t);
    paintPath(ctx, alt, t);
    paintFox(ctx, alt, t);
    drawGrain(ctx, 0, 0, 606, 548, 0.05);
    drawVignette(ctx, 0, 0, 606, 548, '#04051a', 0.34);
  },
};

// ---- sky ----------------------------------------------------------------------------

function skyGradient(ctx) {
  return linear(ctx, 0, 0, 0, 440, [
    [0, '#060926'],
    [0.3, '#0e1044'],
    [0.6, '#261b6a'],
    [0.82, '#4c2e86'],
    [1, '#8a4a90'],
  ]);
}

const SKY_STARS = (() => {
  const rnd = createRandom(47);
  const avoid = [[102, 86, 44], [472, 108, 46], [382, 158, 36], [556, 84, 40]];
  const list = [];
  for (let i = 0; i < 120; i++) {
    const x = 6 + rnd() * 594;
    const y = 6 + rnd() * 390;
    const r = 0.6 + rnd() * (rnd() > 0.85 ? 2.1 : 1.2);
    const a = 0.3 + rnd() * 0.55;
    if (avoid.some(([ax, ay, ar]) => Math.hypot(x - ax, y - ay) < ar)) continue;
    list.push({ x, y, r, a, warm: rnd() > 0.8 });
  }
  return list;
})();

const GALAXY = (() => {
  const rnd = createRandom(91);
  const pts = [];
  for (let i = 0; i < 80; i++) {
    const k = rnd();
    const bx = lerp(20, 580, k);
    const by = lerp(452, 18, k) + (rnd() - 0.5) * 26;
    const spread = ((rnd() + rnd() + rnd()) / 3 - 0.5) * 110;
    pts.push({ x: bx + spread * 0.82, y: by + spread * 0.45, r: 0.5 + rnd() * 1.1, a: 0.25 + rnd() * 0.5 });
  }
  return pts;
})();

function paintSky(ctx, alt, t) {
  fillRect(ctx, 0, 0, 606, 448, skyGradient(ctx));

  // Nebula washes
  glowEllipse(ctx, 420, 180, 250, 130, '#9a4ac8', 0.22);
  glowEllipse(ctx, 110, 250, 170, 100, '#2a9ab8', 0.16);
  glowEllipse(ctx, 300, 424, 320, 84, '#ff8f9a', 0.28);

  // Milky way clouds and dense stars
  for (let i = 0; i < 9; i++) {
    const k = (i + 0.5) / 9;
    const x = lerp(20, 580, k);
    const y = lerp(452, 18, k);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.62);
    ellipse(ctx, 0, 0, 78, 20, 0, withAlpha(i % 2 === 0 ? '#8a7ae0' : '#5a8ae0', 0.09));
    ctx.restore();
  }
  for (const s of GALAXY) circle(ctx, s.x, s.y, s.r, withAlpha('#e8ecff', s.a));
  for (const s of SKY_STARS) {
    circle(ctx, s.x, s.y, s.r, withAlpha(s.warm ? '#ffe8c8' : '#e6eeff', s.a));
  }
  // A few crisp sparkles well away from the difference spots
  for (const [x, y, r, ph] of [[178, 66, 7, 0], [330, 40, 8, 1.7], [228, 250, 6, 3.1], [52, 200, 6.5, 4.4], [588, 206, 7, 2.3], [148, 222, 5, 5.2]]) {
    const tw = 0.7 + 0.3 * Math.sin(t * 1.8 + ph);
    sparkle(ctx, x, y, r * tw, '#fff4dc', 0.9, 0.1);
  }

  drawMoon(ctx, alt);
  drawPlanet(ctx, alt);
  drawConstellation(ctx, alt);
  if (!alt('shooting-star')) drawShootingStar(ctx, 508, 82, 446, 130, t);
}

function drawMoon(ctx, alt) {
  const x = 100;
  const y = 86;
  glow(ctx, x, y, 62, '#ffe2a6', 0.3);
  circle(ctx, x, y, 26, radial(ctx, x - 8, y - 8, 2, x, y, 27, [
    [0, '#fffbe8'],
    [0.65, '#ffeec4'],
    [1, '#ffd88e'],
  ]));
  // Crescent carve: matches the sky gradient exactly
  circle(ctx, x + 12, y - 6, 22, skyGradient(ctx));
  if (!alt('moon-star')) {
    // A tiny star tucked into the crescent's cradle
    glow(ctx, x + 11, y + 3, 16, '#ffe08a', 0.5);
    drawStar(ctx, x + 11, y + 3, 6.5, 5, 0.48, -Math.PI / 2 + 0.2, '#ffe69a');
  }
}

function drawPlanet(ctx, alt) {
  const x = 556;
  const y = 84;
  glow(ctx, x, y, 34, '#ffb46e', 0.3);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.35);
  const ringed = !alt('planet-ring');
  if (ringed) {
    ellipse(ctx, 0, 0, 26, 8, 0, null, withAlpha('#ffd9a0', 0.85), 3.5);
  }
  circle(ctx, 0, 0, 13.5, radial(ctx, -5, -5, 1.5, 0, 0, 15, [
    [0, '#ffe2b0'],
    [0.5, '#ffb46e'],
    [1, '#d9744a'],
  ]));
  // Cloud bands
  ctx.save();
  circle(ctx, 0, 0, 13.5, null);
  ctx.beginPath();
  ctx.arc(0, 0, 13.5, 0, TAU);
  ctx.clip();
  fillRect(ctx, -15, -6, 30, 3.4, withAlpha('#fff1dc', 0.45));
  fillRect(ctx, -15, 3, 30, 3, withAlpha('#a84a3a', 0.35));
  ctx.restore();
  if (ringed) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-30, 0, 60, 14);
    ctx.clip();
    ellipse(ctx, 0, 0, 26, 8, 0, null, withAlpha('#ffe4b8', 0.95), 3.5);
    ctx.restore();
  }
  circle(ctx, -4.5, -4.5, 2.2, withAlpha('#ffffff', 0.5));
  ctx.restore();
}

function drawConstellation(ctx, alt) {
  const pts = [
    [246, 140],
    [288, 112],
    [332, 124],
  ];
  if (!alt('constellation-extra')) pts.push([382, 158]);
  ctx.save();
  ctx.strokeStyle = withAlpha('#9fd0ff', 0.55);
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    if (i === 0) ctx.moveTo(pts[i][0], pts[i][1]);
    else ctx.lineTo(pts[i][0], pts[i][1]);
  }
  ctx.stroke();
  ctx.restore();
  for (const [x, y] of pts) {
    glow(ctx, x, y, 12, '#bfe4ff', 0.45);
    sparkle(ctx, x, y, 6.5, '#f2f8ff', 1, 0.3);
    circle(ctx, x, y, 2.4, '#ffffff');
  }
}

function drawShootingStar(ctx, x0, y0, x1, y1, t) {
  const flick = 0.85 + 0.15 * Math.sin(t * 3.2);
  const g = linear(ctx, x0, y0, x1, y1, [
    [0, withAlpha('#b8e0ff', 0)],
    [0.45, withAlpha('#cfe8ff', 0.55 * flick)],
    [1, withAlpha('#ffffff', 0.95)],
  ]);
  ctx.save();
  ctx.strokeStyle = g;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  // A second thinner trail
  ctx.strokeStyle = withAlpha('#9fd0ff', 0.35 * flick);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x0 + 14, y0 + 12);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.restore();
  glow(ctx, x1, y1, 22, '#cfe8ff', 0.7);
  sparkle(ctx, x1, y1, 9 * flick, '#ffffff', 1, 0.5);
  circle(ctx, x1, y1, 3, '#ffffff');
}

// ---- mountains, ground, trees -------------------------------------------------------

function paintMountains(ctx) {
  tangentPeaks(ctx);
  const far = [[0, 444], [26, 392], [58, 412], [96, 364], [140, 400], [190, 374], [236, 400], [296, 354], [342, 390], [380, 374], [420, 402], [470, 408], [520, 404], [566, 354], [606, 386], [606, 462], [0, 462]];
  polygon(ctx, far, linear(ctx, 0, 350, 0, 460, [
    [0, '#403a86'],
    [0.6, '#2c286c'],
    [1, '#1f1c58'],
  ]));
  // Snowcaps
  const caps = [[96, 364, 15], [296, 354, 18], [566, 354, 16], [190, 374, 10], [380, 374, 10]];
  for (const [px, py, s] of caps) {
    polygon(ctx, [[px, py], [px + s, py + s * 1.15], [px + s * 0.4, py + s * 0.9], [px, py + s * 1.2], [px - s * 0.45, py + s * 0.95], [px - s * 0.8, py + s * 1.1]], withAlpha('#d4d2f8', 0.85));
  }
  const near = [[0, 462], [58, 438], [128, 450], [212, 434], [300, 452], [366, 440], [432, 454], [512, 442], [606, 456], [606, 548], [0, 548]];
  polygon(ctx, near, linear(ctx, 0, 436, 0, 548, [
    [0, '#1c1a54'],
    [0.4, '#141240'],
    [1, '#0a0826'],
  ]));
  // Rim light on the near ridge
  ctx.save();
  ctx.strokeStyle = withAlpha('#8a88d0', 0.4);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 462);
  ctx.lineTo(58, 438);
  ctx.lineTo(128, 450);
  ctx.lineTo(212, 434);
  ctx.lineTo(300, 452);
  ctx.lineTo(366, 440);
  ctx.lineTo(432, 454);
  ctx.lineTo(512, 442);
  ctx.lineTo(606, 456);
  ctx.stroke();
  ctx.restore();
}

function tangentPeaks(ctx) {
  // pinpoint stars just above the ridge (kept for depth)
  for (const [x, y] of [[40, 428], [148, 420], [260, 424], [410, 428], [586, 418]]) {
    circle(ctx, x, y, 1.2, withAlpha('#dfe8ff', 0.6));
  }
}

function paintGround(ctx, t) {
  // Snow patches and rock shadows on the ridge
  const rnd = createRandom(515);
  for (let i = 0; i < 9; i++) {
    const x = 30 + rnd() * 546;
    const y = 474 + rnd() * 58;
    ellipse(ctx, x, y, 26 + rnd() * 30, 6 + rnd() * 5, (rnd() - 0.5) * 0.2, withAlpha('#8a88c8', 0.16 + rnd() * 0.1));
  }
  // Rocks along the bottom corners
  polygon(ctx, [[0, 548], [0, 512], [34, 500], [74, 520], [96, 548]], linear(ctx, 0, 500, 0, 548, [
    [0, '#23215e'],
    [1, '#0d0b2c'],
  ]));
  ellipse(ctx, 42, 502, 22, 5, -0.2, withAlpha('#a8a6e0', 0.35));
  polygon(ctx, [[606, 548], [606, 506], [566, 498], [528, 522], [506, 548]], linear(ctx, 0, 498, 0, 548, [
    [0, '#23215e'],
    [1, '#0d0b2c'],
  ]));
  ellipse(ctx, 566, 501, 20, 4.5, 0.2, withAlpha('#a8a6e0', 0.32));
  void t;
}

function paintTrees(ctx, t) {
  pineTree(ctx, 30, 458, 98, 28, '#16294a', '#c8d4f4', '#2a1e44');
  pineTree(ctx, 66, 462, 72, 22, '#1b3054', '#b8c8ee', '#2a1e44');
  pineTree(ctx, 558, 464, 104, 30, '#16294a', '#c8d4f4', '#2a1e44');
  pineTree(ctx, 590, 470, 80, 24, '#1b3054', '#b8c8ee', '#2a1e44');
  // Faint twinkles among the pines (fireflies in the snow)
  for (const [x, y, ph] of [[18, 500, 0.4], [82, 512, 2.2], [586, 488, 3.6], [540, 470, 1.4]]) {
    glow(ctx, x, y, 8, '#ffe08a', 0.2 + 0.14 * Math.sin(t * 2 + ph));
    circle(ctx, x, y, 1.4, withAlpha('#fff2c2', 0.85));
  }
}

// ---- observatory --------------------------------------------------------------------

function paintObservatory(ctx, alt) {
  // Ground shadow
  ellipse(ctx, 155, 448, 78, 12, 0, withAlpha('#04051a', 0.55));

  // Drum walls
  fillRect(ctx, 100, 356, 110, 84, linear(ctx, 100, 0, 210, 0, [
    [0, '#3c3a76'],
    [0.28, '#7a78b4'],
    [0.6, '#5a5896'],
    [1, '#333168'],
  ]));
  // Vertical panel seams
  for (const sx of [122, 141, 170, 188]) {
    line(ctx, sx, 360, sx, 438, withAlpha('#242256', 0.6), 2);
  }
  // Rim light along the right edge
  line(ctx, 207, 360, 207, 438, withAlpha('#b8b6f0', 0.4), 2.5);

  // Plinth
  fillRoundRect(ctx, 92, 434, 126, 14, 4, linear(ctx, 0, 434, 0, 448, [
    [0, '#4a4884'],
    [1, '#2a2860'],
  ]), withAlpha('#0d0b2c', 0.6), 1.5);
  fillRect(ctx, 94, 435, 122, 2.5, withAlpha('#b8b6f0', 0.35));

  // Door with warm seam of light
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(143, 438);
  ctx.lineTo(143, 404);
  ctx.quadraticCurveTo(155, 392, 167, 404);
  ctx.lineTo(167, 438);
  ctx.closePath();
  ctx.fillStyle = '#25235a';
  ctx.fill();
  ctx.strokeStyle = '#ffc94d';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
  glow(ctx, 155, 414, 16, '#ffcf6b', 0.3);
  circle(ctx, 155, 412, 4.6, '#ffd676');
  line(ctx, 155, 407, 155, 417, '#8a5220', 1.4);
  line(ctx, 149, 412, 161, 412, '#8a5220', 1.4);
  circle(ctx, 162, 428, 2, '#ffc94d');

  // Dome
  const dx = 155;
  const dy = 358;
  const dr = 60;
  ctx.save();
  ctx.beginPath();
  ctx.arc(dx, dy, dr, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, dx - 22, dy - 36, 4, dx, dy - 10, dr + 12, [
    [0, '#dcdaf8'],
    [0.4, '#a4a2dc'],
    [0.75, '#6a68a8'],
    [1, '#454380'],
  ]);
  ctx.fill();
  ctx.clip();
  // Panel ribs
  ctx.strokeStyle = withAlpha('#3a3874', 0.55);
  ctx.lineWidth = 2;
  for (const k of [-0.72, -0.3, 0.12, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, Math.abs(k) * dr + 2, dr, 0, Math.PI, 0);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(dx, dy, dr, 20, 0, Math.PI, 0);
  ctx.stroke();
  // Highlight sheen
  ctx.strokeStyle = withAlpha('#ffffff', 0.5);
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(dx, dy, dr - 9, Math.PI * 1.16, Math.PI * 1.4);
  ctx.stroke();
  ctx.restore();

  // Base ring with rivets
  fillRoundRect(ctx, 91, 352, 128, 12, 5, linear(ctx, 0, 352, 0, 364, [
    [0, '#e8b45c'],
    [0.5, '#c9892e'],
    [1, '#8e5a1c'],
  ]), '#5e3a12', 1.5);
  for (let i = 0; i < 9; i++) circle(ctx, 100 + i * 14, 358, 2, '#7a4c18');

  // Gold star emblem on the dome (present on the left only)
  if (!alt('dome-emblem')) {
    glow(ctx, 126, 334, 22, '#ffd166', 0.4);
    drawStar(ctx, 126, 334, 12, 5, 0.45, -Math.PI / 2, radial(ctx, 122, 330, 1, 126, 334, 13, [
      [0, '#fff0b8'],
      [1, '#f0a83c'],
    ]), '#7a4c18', 1.6);
  }

  // Slit and telescope
  ctx.save();
  ctx.translate(150, 346);
  ctx.rotate(-0.78);
  fillRoundRect(ctx, -8, -17, 46, 34, 12, '#191744', withAlpha('#8a88d0', 0.5), 1.6);
  // Telescope tube
  fillRoundRect(ctx, 2, -9, 76, 18, 5, linear(ctx, 0, -9, 0, 9, [
    [0, '#ffe2a0'],
    [0.45, '#e0a04a'],
    [1, '#9c6224'],
  ]), '#5e3a14', 1.6);
  // Brass bands
  fillRoundRect(ctx, 14, -10, 8, 20, 3, '#8a5a24');
  fillRoundRect(ctx, 58, -10, 7, 20, 3, '#8a5a24');
  // Flared end ring
  fillRoundRect(ctx, 74, -14, 12, 28, 4, linear(ctx, 0, -14, 0, 14, [
    [0, '#ffe8b0'],
    [1, '#b8782e'],
  ]), '#5e3a14', 1.8);
  // Lens: sky-cyan on the left, coral on the right
  const lens = alt('telescope-lens') ? '#ff7c62' : '#7fe6ff';
  const lensLight = alt('telescope-lens') ? '#ffd0b0' : '#e2fbff';
  circle(ctx, 86, 0, 9.5, radial(ctx, 83, -3, 1, 86, 0, 10.5, [
    [0, lensLight],
    [0.55, lens],
    [1, alt('telescope-lens') ? '#c94a4a' : '#2a7fae'],
  ]), '#4a2a12', 1.6);
  circle(ctx, 83, -3, 2.2, withAlpha('#ffffff', 0.8));
  // Eyepiece
  fillRoundRect(ctx, -4, -5, 8, 10, 2, '#4a4884', '#242256', 1.4);
  ctx.restore();
}

// ---- cabin --------------------------------------------------------------------------

function paintCabin(ctx, alt, t) {
  // Shadow
  ellipse(ctx, 466, 454, 86, 12, 0, withAlpha('#04051a', 0.55));

  // Chimney with snow cap + smoke puffs
  fillRoundRect(ctx, 500, 330, 22, 54, 3, linear(ctx, 500, 0, 522, 0, [
    [0, '#6e4260'],
    [1, '#4a2a44'],
  ]), '#2a1630', 1.5);
  for (const by of [342, 356, 370]) {
    line(ctx, 502, by, 520, by, withAlpha('#2a1630', 0.45), 1.5);
  }
  fillRoundRect(ctx, 496, 326, 30, 9, 4, '#dfe4ff');
  // Smoke: two puffs on the left, three on the right
  const puff = (x, y, r, a) => {
    circle(ctx, x, y, r, withAlpha('#b8b6e8', a));
    circle(ctx, x - r * 0.25, y - r * 0.25, r * 0.6, withAlpha('#e0defc', a * 0.8));
  };
  puff(514, 310, 8, 0.5);
  puff(524, 292, 10.5, 0.42);
  if (alt('smoke-extra')) puff(540, 268, 12.5, 0.36);

  // Log wall
  fillRect(ctx, 400, 392, 132, 62, linear(ctx, 0, 392, 0, 454, [
    [0, '#4c2c48'],
    [0.55, '#3a2038'],
    [1, '#2a162c'],
  ]));
  ctx.save();
  ctx.strokeStyle = withAlpha('#1e0f24', 0.55);
  ctx.lineWidth = 2;
  for (let ly = 402; ly < 452; ly += 10) {
    ctx.beginPath();
    ctx.moveTo(400, ly);
    ctx.lineTo(532, ly);
    ctx.stroke();
  }
  ctx.restore();
  // Warm rim light from the window on the logs
  glowEllipse(ctx, 456, 414, 46, 34, '#ffb454', 0.24);

  // Roof
  polygon(ctx, [[378, 396], [466, 334], [554, 396], [538, 400], [466, 350], [394, 400]], linear(ctx, 378, 334, 554, 398, [
    [0, '#55407a'],
    [0.5, '#3d2c5e'],
    [1, '#2a1c46'],
  ]), '#1c1234', 2);
  // Snow blanket on the roof
  polygon(ctx, [[388, 386], [466, 326], [546, 386], [530, 386], [466, 340], [404, 386]], '#e6e8ff');
  polygon(ctx, [[388, 386], [466, 326], [546, 386], [540, 388], [466, 334], [396, 388]], withAlpha('#b8bcf0', 0.8));
  // Eave icicles
  for (const ix of [400, 414, 430, 522, 536]) {
    polygon(ctx, [[ix - 3, 396], [ix + 3, 396], [ix, 408]], withAlpha('#cfe8ff', 0.85));
  }

  // Weather vane at the roof peak: arrow pointing right on the left, left on the right.
  line(ctx, 466, 334, 466, 302, '#c9892e', 3);
  circle(ctx, 466, 302, 3.4, '#ffd166', '#7a4c18', 1.2);
  const dir = alt('weather-vane') ? -1 : 1;
  line(ctx, 466 - dir * 18, 310, 466 + dir * 20, 310, '#ffd166', 3.4);
  polygon(ctx, [[466 + dir * 24, 310], [466 + dir * 12, 304], [466 + dir * 12, 316]], '#ffd166');
  polygon(ctx, [[466 - dir * 18, 310], [466 - dir * 28, 303], [466 - dir * 26, 310], [466 - dir * 28, 317]], '#ffd166');
  circle(ctx, 466, 310, 2.4, '#8a5a20');

  // Door
  fillRoundRect(ctx, 404, 412, 26, 42, 5, '#2a172c', withAlpha('#8a5a3a', 0.6), 1.6);
  circle(ctx, 424, 434, 2.2, '#ffc94d');
  // Warm threshold light
  fillRoundRect(ctx, 402, 448, 30, 6, 3, withAlpha('#ffcf6b', 0.5));

  // Window: four panes on the left, two panes on the right.
  ctx.save();
  const wx = 436;
  const wy = 394;
  const ww = 40;
  const wh = 36;
  fillRoundRect(ctx, wx - 4, wy - 4, ww + 8, wh + 8, 5, '#2a172c');
  fillRoundRect(ctx, wx, wy, ww, wh, 2, radial(ctx, wx + ww / 2, wy + wh / 2, 3, wx + ww / 2, wy + wh / 2, 28, [
    [0, '#fff2b8'],
    [0.55, '#ffcf6b'],
    [1, '#f09a3e'],
  ]));
  ctx.strokeStyle = '#2a172c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  if (!alt('cabin-window-panes')) {
    ctx.moveTo(wx, wy + wh / 2);
    ctx.lineTo(wx + ww, wy + wh / 2);
  }
  ctx.stroke();
  // Cozy silhouette in the top-left pane: a tiny potted plant
  fillRoundRect(ctx, wx + 7, wy + 13, 8, 6, 1.5, withAlpha('#8a4a2a', 0.55));
  ctx.restore();
  glow(ctx, 456, 414, 44, '#ffcf6b', 0.28);
  // Sill snow
  fillRoundRect(ctx, 432, 428, 48, 5, 2.5, '#e6e8ff');
}

// ---- path, lanterns, fox ------------------------------------------------------------

function paintPath(ctx, alt, t) {
  // Stepping stones from the cabin door down to the bottom edge
  const stones = [[418, 466, 15, 5], [398, 488, 17, 6], [366, 510, 19, 6.5], [328, 530, 21, 7], [286, 546, 23, 7.5]];
  for (const [x, y, rx, ry] of stones) {
    ellipse(ctx, x, y + 2, rx, ry, 0, withAlpha('#04051a', 0.45));
    ellipse(ctx, x, y, rx, ry, 0, linear(ctx, 0, y - ry, 0, y + ry, [
      [0, '#4a4886'],
      [1, '#2c2a66'],
    ]), withAlpha('#8a88c8', 0.4), 1.5);
    ellipse(ctx, x - rx * 0.25, y - ry * 0.3, rx * 0.45, ry * 0.4, 0, withAlpha('#c8c6f4', 0.4));
  }

  drawLantern(ctx, 478, 452, 14, t, true);
  if (!alt('path-lantern')) drawLantern(ctx, 434, 486, 14, t, false);
  drawLantern(ctx, 386, 520, 12, t, false);
}

function drawLantern(ctx, x, baseY, h, t, tall) {
  const lampY = baseY - h;
  // Post
  line(ctx, x, baseY, x, lampY + 4, '#3a2a52', 4);
  line(ctx, x - 1.5, baseY, x - 1.5, lampY + 4, withAlpha('#a8a6e0', 0.5), 1.4);
  ellipse(ctx, x, baseY + 1, 9, 3, 0, withAlpha('#04051a', 0.5));
  // Halo
  const flick = 0.9 + 0.1 * Math.sin(t * 4.5 + x * 0.2);
  glow(ctx, x, lampY, 34 * flick, '#ffc45a', 0.42);
  // Lamp housing
  fillRoundRect(ctx, x - 8, lampY - 10, 16, 20, 4, '#2a1c3a', withAlpha('#c9892e', 0.8), 1.6);
  fillRoundRect(ctx, x - 5.5, lampY - 7, 11, 14, 2.5, '#ffd676');
  fillRoundRect(ctx, x - 9.5, lampY - 13, 19, 5, 2, '#3a2a52');
  circle(ctx, x, lampY - 15, 2.6, '#ffc94d');
  if (tall) circle(ctx, x, baseY - 2, 5, '#3a2a52');
}

function paintFox(ctx, alt, t) {
  const x = 288;
  const y = 478;
  const orange = '#ff8a4a';
  const orangeDark = '#d8622e';
  const cream = '#fff1dc';

  // Rock perch
  ellipse(ctx, x - 4, y + 26, 40, 13, 0, linear(ctx, 0, y + 14, 0, y + 40, [
    [0, '#33317a'],
    [1, '#161440'],
  ]), withAlpha('#0a0826', 0.6), 1.6);
  ellipse(ctx, x - 10, y + 18, 28, 6, -0.12, withAlpha('#c8c6f4', 0.45));

  // Bushy tail sweeping left with cream tip
  ctx.save();
  ctx.translate(x - 24, y + 2);
  ctx.rotate(-0.62);
  ellipse(ctx, 0, 0, 24, 11, 0, radial(ctx, 4, -3, 2, 0, 0, 26, [
    [0, '#ffa466'],
    [0.6, orange],
    [1, orangeDark],
  ]));
  ellipse(ctx, -22, 0, 7, 7, 0, cream);
  ctx.restore();

  // Body and haunch
  ellipse(ctx, x - 8, y + 8, 15, 16, 0.05, orange);
  ellipse(ctx, x + 2, y - 6, 12, 19, -0.12, orange);
  ellipse(ctx, x + 6, y - 4, 6.5, 13, -0.12, cream);
  // Front legs
  fillRoundRect(ctx, x + 2, y + 2, 7, 20, 3.5, orangeDark);
  fillRoundRect(ctx, x + 10, y + 4, 7, 18, 3.5, orangeDark);
  ellipse(ctx, x + 5.5, y + 22, 5, 3, 0, '#2a1c3a');
  ellipse(ctx, x + 13.5, y + 22, 5, 3, 0, '#2a1c3a');

  // Head facing right
  const hx = x + 9;
  const hy = y - 24;
  // Ears
  polygon(ctx, [[hx - 8, hy - 6], [hx - 10, hy - 20], [hx - 1, hy - 11]], orange);
  polygon(ctx, [[hx + 2, hy - 11], [hx + 10, hy - 20], [hx + 9, hy - 5]], orange);
  polygon(ctx, [[hx - 7, hy - 8], [hx - 8.5, hy - 16], [hx - 3, hy - 11]], '#3a2038');
  polygon(ctx, [[hx + 4, hy - 10], [hx + 9, hy - 16], [hx + 8, hy - 8]], '#3a2038');
  // Head and snout
  circle(ctx, hx, hy, 11, orange);
  polygon(ctx, [[hx + 6, hy - 4], [hx + 23, hy + 1], [hx + 6, hy + 6]], orange);
  ellipse(ctx, hx + 18, hy + 1.5, 6, 4.5, 0.05, cream);
  circle(ctx, hx + 24, hy + 1, 2.2, '#2a1c3a');
  // Cheek, eye
  ellipse(ctx, hx + 3, hy + 2, 7, 5, 0.1, cream);
  circle(ctx, hx + 5, hy - 3, 1.8, '#2a1c3a');
  circle(ctx, hx + 5.6, hy - 3.6, 0.6, '#ffffff');
  line(ctx, hx + 21, hy + 3, hx + 33, hy + 2, withAlpha('#fff4dc', 0.7), 1.2);
  line(ctx, hx + 21, hy + 4.5, hx + 32, hy + 6, withAlpha('#fff4dc', 0.7), 1.2);

  // Teal scarf around the neck: present on the left, gone on the right.
  if (!alt('fox-scarf')) {
    ctx.save();
    ctx.translate(hx - 3, hy + 13);
    ctx.rotate(-0.14);
    fillRoundRect(ctx, -11, -5, 23, 10, 5, linear(ctx, -11, -5, 12, 5, [
      [0, '#8af0cc'],
      [1, '#35c2b0'],
    ]), '#1f8a80', 1.4);
    // Fluttering tail of the scarf
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.quadraticCurveTo(-22, -12, -32, -4 + Math.sin(t * 2.2) * 2.5);
    ctx.quadraticCurveTo(-24, 0, -28, 8 + Math.sin(t * 2.2 + 1) * 2);
    ctx.quadraticCurveTo(-16, 5, -8, 4);
    ctx.closePath();
    ctx.fillStyle = '#4fd6bc';
    ctx.fill();
    ctx.strokeStyle = '#1f8a80';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    // Little fringe stripes
    line(ctx, -22, -6, -26, -2, withAlpha('#fff4dc', 0.7), 1.6);
    ctx.restore();
  }
  // Soft ground shadow under the fox
  void lerp;
}
