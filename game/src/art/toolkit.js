// toolkit.js — shared canvas drawing helpers for Oddwood's storybook scenes: colour maths,
// gradients, glows, rounded shapes, stars, clouds, trees, waves, gears, leaves, flowers, fish,
// birds, flames, paper lanterns, text, film grain and vignettes. Every helper leaves the
// canvas state as it found it, so scenes can layer them freely.

export const TAU = Math.PI * 2;

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, k) {
  return a + (b - a) * k;
}

export function easeOutCubic(k) {
  const c = clamp(k, 0, 1);
  return 1 - (1 - c) ** 3;
}

export function easeInOutSine(k) {
  return -(Math.cos(Math.PI * clamp(k, 0, 1)) - 1) / 2;
}

export function easeOutBack(k) {
  const c = clamp(k, 0, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (c - 1) ** 3 + c1 * (c - 1) ** 2;
}

/** Small deterministic PRNG (mulberry32): the same seed always paints the same scene. */
export function createRandom(seed) {
  let a = seed | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- colour helpers ----------------------------------------------------------------

function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r, g, b) {
  const c = (v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** '#rrggbb' + alpha → rgba() string (non-hex colours pass through untouched). */
export function withAlpha(hex, alpha) {
  if (typeof hex !== 'string' || !hex.startsWith('#')) return hex;
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha, 0, 1)})`;
}

/** Lighten (amount > 0) or darken (amount < 0) a hex colour; amount is -1..1. */
export function shade(hex, amount) {
  const [r, g, b] = hexToRgb(hex);
  const target = amount >= 0 ? 255 : 0;
  const k = Math.abs(clamp(amount, -1, 1));
  return rgbToHex(lerp(r, target, k), lerp(g, target, k), lerp(b, target, k));
}

/** Blend two hex colours; k = 0 gives a, k = 1 gives b. */
export function mixHex(a, b, k) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k));
}

export function linear(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(clamp(o, 0, 1), c);
  return g;
}

export function radial(ctx, x0, y0, r0, x1, y1, r1, stops) {
  const g = ctx.createRadialGradient(x0, y0, Math.max(0, r0), x1, y1, Math.max(r0 + 0.01, r1));
  for (const [o, c] of stops) g.addColorStop(clamp(o, 0, 1), c);
  return g;
}

// ---- primitives --------------------------------------------------------------------

export function fillRect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function polygon(ctx, pts, fill, stroke = null, lw = 1) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function line(ctx, x0, y0, x1, y1, color, lw = 1, cap = 'round') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.restore();
}

export function circle(ctx, x, y, r, fill = null, stroke = null, lw = 1) {
  if (r <= 0) return;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function ellipse(ctx, x, y, rx, ry, rot = 0, fill = null, stroke = null, lw = 1) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, rr);
}

export function fillRoundRect(ctx, x, y, w, h, r, fill = null, stroke = null, lw = 1) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }
}

/** Soft radial light: colour fades from `alpha` at the centre to transparent at radius r. */
export function glow(ctx, x, y, r, color, alpha = 0.55) {
  if (r <= 0 || alpha <= 0) return;
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, withAlpha(color, alpha));
  g.addColorStop(0.42, withAlpha(color, alpha * 0.45));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Soft elliptical glow (for reflections and pools of light lying flat). */
export function glowEllipse(ctx, x, y, rx, ry, color, alpha = 0.5) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / Math.max(0.01, rx));
  glow(ctx, 0, 0, rx, color, alpha);
  ctx.restore();
}

// ---- storybook motifs --------------------------------------------------------------

export function starPath(ctx, x, y, r, points = 5, inner = 0.45, rot = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * inner;
    const a = rot + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawStar(ctx, x, y, r, points = 5, inner = 0.45, rot = -Math.PI / 2, fill = '#fff4dc', stroke = null, lw = 1) {
  starPath(ctx, x, y, r, points, inner, rot);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

/** Four-point glint used for stars and sparkles. */
export function sparkle(ctx, x, y, r, color = '#fff4dc', alpha = 1, rot = 0) {
  if (r <= 0.2 || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(alpha, 0, 1);
  ctx.fillStyle = color;
  ctx.beginPath();
  const waist = r * 0.2;
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : waist;
    const a = rot + (i * Math.PI) / 4;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Puffy cloud whose base sits at (x, y); width w. */
export function drawCloud(ctx, x, y, w, color, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= clamp(alpha, 0, 1);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y - w * 0.08, w * 0.48, w * 0.115, 0, 0, TAU);
  ctx.arc(x - w * 0.2, y - w * 0.13, w * 0.13, 0, TAU);
  ctx.arc(x + w * 0.02, y - w * 0.21, w * 0.17, 0, TAU);
  ctx.arc(x + w * 0.22, y - w * 0.11, w * 0.11, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function pineTree(ctx, x, baseY, height, halfW, fill, snow = null, trunk = '#2b1a2e') {
  ctx.fillStyle = trunk;
  ctx.fillRect(x - halfW * 0.12, baseY - height * 0.16, halfW * 0.24, height * 0.16);
  const tiers = [
    { top: baseY - height, bottom: baseY - height * 0.5, w: halfW * 0.62 },
    { top: baseY - height * 0.74, bottom: baseY - height * 0.27, w: halfW * 0.84 },
    { top: baseY - height * 0.48, bottom: baseY - height * 0.04, w: halfW },
  ];
  for (const t of tiers) {
    polygon(ctx, [[x, t.top], [x + t.w, t.bottom], [x - t.w, t.bottom]], fill);
    if (snow) {
      const h = t.bottom - t.top;
      polygon(ctx, [[x, t.top], [x + t.w * 0.4, t.top + h * 0.4], [x + t.w * 0.08, t.top + h * 0.27], [x - t.w * 0.3, t.top + h * 0.42]], snow);
    }
  }
}

export function roundTree(ctx, x, baseY, r, fill, highlight = null, trunk = '#3d2a2a') {
  fillRoundRect(ctx, x - r * 0.12, baseY - r * 1.0, r * 0.24, r * 1.05, r * 0.08, trunk);
  circle(ctx, x, baseY - r * 1.3, r, fill);
  if (highlight) {
    circle(ctx, x - r * 0.34, baseY - r * 1.52, r * 0.46, highlight);
    circle(ctx, x + r * 0.36, baseY - r * 1.12, r * 0.4, highlight);
  }
}

/** One wavy line from x0 to x1 around height y (water ripples, wires, steam). */
export function waveLine(ctx, x0, x1, y, amp, wavelength, phase, color, lw = 2, alpha = 1) {
  ctx.save();
  ctx.globalAlpha *= clamp(alpha, 0, 1);
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = x0; x <= x1; x += 4) {
    const yy = y + Math.sin((x / wavelength) * TAU + phase) * amp;
    if (x === x0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  }
  ctx.stroke();
  ctx.restore();
}

/** Filled wave band whose top edge is the wave at height y, extending down to y + depth. */
export function waveFill(ctx, x0, x1, y, amp, wavelength, phase, fill, depth = 300) {
  ctx.beginPath();
  ctx.moveTo(x0, y + depth);
  for (let x = x0; x <= x1; x += 4) ctx.lineTo(x, y + Math.sin((x / wavelength) * TAU + phase) * amp);
  ctx.lineTo(x1, y + depth);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Toothy cog wheel. r is the outer radius. */
export function drawGear(ctx, x, y, r, teeth, rot, fill, stroke = null, lw = 1.5, hub = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  const rOuter = r;
  const rRoot = r * 0.8;
  const seg = TAU / teeth;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = i * seg;
    const shape = [[-0.24, rRoot], [-0.15, rOuter], [0.15, rOuter], [0.24, rRoot]];
    for (let k = 0; k < shape.length; k++) {
      const ang = a + shape[k][0] * seg;
      const rad = shape[k][1];
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0 && k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, rRoot * 1.02, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) ctx.stroke();
  // hub ring and spokes give the wheel depth
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.52, 0, TAU);
  ctx.strokeStyle = stroke || shade(fill, -0.3);
  ctx.lineWidth = Math.max(1.2, r * 0.07);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = i * (Math.PI / 2) + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.18, Math.sin(a) * r * 0.18);
    ctx.lineTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.2, 0, TAU);
  ctx.fillStyle = hub || shade(fill, -0.28);
  ctx.fill();
  if (stroke) ctx.stroke();
  ctx.restore();
}

/** Pointed leaf growing from (x, y) at rotation rot (radians). */
export function drawLeaf(ctx, x, y, length, width, rot, fill, veinColor = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (veinColor) {
    ctx.strokeStyle = veinColor;
    ctx.lineWidth = Math.max(1, width * 0.08);
    ctx.beginPath();
    ctx.moveTo(length * 0.08, 0);
    ctx.lineTo(length * 0.9, 0);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawFlower(ctx, x, y, r, petals, petalColor, centerColor, rot = 0, petalEdge = null) {
  for (let i = 0; i < petals; i++) {
    const a = rot + (i / petals) * TAU;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(r * 0.62, 0, r * 0.62, r * 0.34, 0, 0, TAU);
    ctx.fillStyle = petalColor;
    ctx.fill();
    if (petalEdge) {
      ctx.strokeStyle = petalEdge;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }
  circle(ctx, x, y, r * 0.34, centerColor);
}

/** Little fish facing right (facing = -1 flips it); tailPhase animates the tail. */
export function drawFish(ctx, x, y, len, body, fin, facing = 1, tailPhase = 0, belly = null, stroke = null) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  const h = len * 0.42;
  ctx.save();
  ctx.translate(-len * 0.42, 0);
  ctx.rotate(Math.sin(tailPhase) * 0.22);
  polygon(ctx, [[0, 0], [-len * 0.34, -h * 0.62], [-len * 0.26, 0], [-len * 0.34, h * 0.62]], fin);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-len * 0.45, 0);
  ctx.quadraticCurveTo(0, -h * 1.15, len * 0.5, 0);
  ctx.quadraticCurveTo(0, h * 1.15, -len * 0.45, 0);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1, len * 0.03);
    ctx.stroke();
  }
  if (belly) {
    ctx.beginPath();
    ctx.moveTo(-len * 0.32, h * 0.14);
    ctx.quadraticCurveTo(0, h * 0.95, len * 0.38, h * 0.08);
    ctx.quadraticCurveTo(0, h * 0.3, -len * 0.32, h * 0.14);
    ctx.closePath();
    ctx.fillStyle = belly;
    ctx.fill();
  }
  polygon(ctx, [[-len * 0.12, -h * 0.62], [len * 0.06, -h * 1.12], [len * 0.2, -h * 0.45]], fin);
  circle(ctx, len * 0.28, -h * 0.12, len * 0.045, '#1a1430');
  circle(ctx, len * 0.3, -h * 0.14, len * 0.017, '#ffffff');
  ctx.restore();
}

/** Gull drawn as a soft "m" stroke; flap animates the wingtips. */
export function drawBird(ctx, x, y, size, color = '#1c1630', flap = 0) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, size * 0.17);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const lift = Math.sin(flap) * size * 0.2;
  ctx.beginPath();
  ctx.moveTo(x - size, y - lift);
  ctx.quadraticCurveTo(x - size * 0.45, y - size * 0.6, x, y);
  ctx.quadraticCurveTo(x + size * 0.45, y - size * 0.6, x + size, y - lift);
  ctx.stroke();
  ctx.restore();
}

export function drawFlame(ctx, x, y, height, width, outer, inner, t = 0) {
  const sway = Math.sin(t * 9) * width * 0.12;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - width / 2, y);
  ctx.bezierCurveTo(x - width * 0.62, y - height * 0.4, x - width * 0.1 + sway, y - height * 0.55, x + sway, y - height);
  ctx.bezierCurveTo(x + width * 0.2 + sway, y - height * 0.6, x + width * 0.62, y - height * 0.4, x + width / 2, y);
  ctx.closePath();
  ctx.fillStyle = outer;
  ctx.fill();
  const h2 = height * 0.6;
  const w2 = width * 0.54;
  ctx.beginPath();
  ctx.moveTo(x - w2 / 2, y);
  ctx.bezierCurveTo(x - w2 * 0.6, y - h2 * 0.4, x - w2 * 0.05 + sway * 0.6, y - h2 * 0.5, x + sway * 0.5, y - h2);
  ctx.bezierCurveTo(x + w2 * 0.2 + sway * 0.6, y - h2 * 0.55, x + w2 * 0.6, y - h2 * 0.35, x + w2 / 2, y);
  ctx.closePath();
  ctx.fillStyle = inner;
  ctx.fill();
  ctx.restore();
}

/** Paper lantern with a warm halo, dark caps and a little tassel. r is the body radius. */
export function drawLantern(ctx, x, y, r, color, t = 0, options = {}) {
  const { glowRadius = r * 3.2, glowAlpha = 0.5, cord = r * 0.9, tassel = r * 0.5, glowColor = color } = options;
  const flicker = 0.9 + 0.1 * Math.sin(t * 5 + x * 0.13);
  if (glowAlpha > 0) glow(ctx, x, y, glowRadius * flicker, glowColor, glowAlpha);
  if (cord > 0) line(ctx, x, y - r - cord, x, y - r, '#2a1c3a', Math.max(1.2, r * 0.08));
  fillRoundRect(ctx, x - r * 0.42, y - r * 1.08, r * 0.84, r * 0.26, r * 0.09, '#3a2238');
  fillRoundRect(ctx, x - r * 0.36, y + r * 0.86, r * 0.72, r * 0.22, r * 0.09, '#3a2238');
  const body = radial(ctx, x - r * 0.26, y - r * 0.32, r * 0.08, x, y, r * 1.08, [
    [0, '#fff7d6'],
    [0.38, color],
    [1, shade(color, -0.28)],
  ]);
  ellipse(ctx, x, y, r * 0.86, r, 0, body, '#3a2238', Math.max(1.2, r * 0.07));
  ctx.save();
  ctx.strokeStyle = 'rgba(40, 20, 10, 0.26)';
  ctx.lineWidth = Math.max(1, r * 0.055);
  ctx.beginPath();
  ctx.moveTo(x, y - r * 0.92);
  ctx.lineTo(x, y + r * 0.92);
  ctx.moveTo(x - r * 0.42, y - r * 0.82);
  ctx.quadraticCurveTo(x - r * 0.6, y, x - r * 0.42, y + r * 0.82);
  ctx.moveTo(x + r * 0.42, y - r * 0.82);
  ctx.quadraticCurveTo(x + r * 0.6, y, x + r * 0.42, y + r * 0.82);
  ctx.stroke();
  ctx.restore();
  if (tassel > 0) {
    line(ctx, x, y + r * 1.06, x, y + r * 1.06 + tassel, '#d9a441', Math.max(1.6, r * 0.11));
    circle(ctx, x, y + r * 1.06 + tassel, Math.max(1.6, r * 0.11), '#d9a441');
  }
}

// ---- text, grain, vignette ---------------------------------------------------------

export function drawText(ctx, text, x, y, opts = {}) {
  const {
    font = '600 16px sans-serif',
    fill = '#fff4dc',
    align = 'left',
    baseline = 'alphabetic',
    alpha = 1,
    letterSpacing = null,
    stroke = null,
    lineWidth = 3,
    maxWidth = null,
  } = opts;
  ctx.save();
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.globalAlpha *= clamp(alpha, 0, 1);
  if (letterSpacing !== null) {
    try {
      ctx.letterSpacing = `${letterSpacing}px`;
    } catch {
      /* older engines simply ignore letterspacing */
    }
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    if (maxWidth) ctx.strokeText(text, x, y, maxWidth);
    else ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = fill;
  if (maxWidth) ctx.fillText(text, x, y, maxWidth);
  else ctx.fillText(text, x, y);
  ctx.restore();
}

let grainCanvas = null;
const grainPatterns = new WeakMap();

function grainPattern(ctx) {
  if (!grainCanvas) {
    grainCanvas = document.createElement('canvas');
    grainCanvas.width = 160;
    grainCanvas.height = 160;
    const g = grainCanvas.getContext('2d');
    const img = g.createImageData(160, 160);
    const rnd = createRandom(90210);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = rnd();
      const c = v > 0.5 ? 255 : 0;
      img.data[i] = c;
      img.data[i + 1] = c;
      img.data[i + 2] = c;
      img.data[i + 3] = Math.floor(Math.abs(v - 0.5) * 2 * 120);
    }
    g.putImageData(img, 0, 0);
  }
  let pat = grainPatterns.get(ctx);
  if (!pat) {
    pat = ctx.createPattern(grainCanvas, 'repeat');
    grainPatterns.set(ctx, pat);
  }
  return pat;
}

/** Paper grain over a rectangle; alpha ~0.05-0.09 keeps scenes looking printed, not noisy. */
export function drawGrain(ctx, x, y, w, h, alpha = 0.06) {
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = grainPattern(ctx);
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

/** Darkened corners for a painted scene, clipped to its rectangle. */
export function drawVignette(ctx, x, y, w, h, color = '#05030f', strength = 0.32) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const cx = x + w / 2;
  const cy = y + h / 2;
  const R = Math.hypot(w, h) * 0.62;
  const g = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.3, cx, cy, R);
  g.addColorStop(0, withAlpha(color, 0));
  g.addColorStop(0.72, withAlpha(color, strength * 0.35));
  g.addColorStop(1, withAlpha(color, strength));
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}
