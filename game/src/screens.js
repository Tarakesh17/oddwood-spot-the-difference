// screens.js — the title screen (scene picker cards) and the four overlay screens:
// scene cleared, time's up, paused, and the end-of-run finale. Everything is drawn to
// the fixed 1280x720 logical frame; layout rects come from layout.js so clicks line up.

import {
  OVERLAY,
  TITLE,
  overlayButtons,
  pointInRect,
  sceneCardRect,
} from './layout.js';
import { COLORS, FONTS } from './config.js';
import {
  TAU,
  circle,
  createRandom,
  drawStar,
  fillRect,
  fillRoundRect,
  glow,
  line,
  linear,
  pineTree,
  polygon,
  radial,
  sparkle,
  withAlpha,
} from './art/toolkit.js';
import { drawButton, drawCheck, drawLanternMark, drawPill } from './widgets.js';
import { SCENES } from './art/scenes.js';

const CARD_ACCENTS = [COLORS.mint, COLORS.sky, COLORS.gold, COLORS.violet, COLORS.rose];

/** Offscreen base versions of every scene, painted once for the title cards. */
export function createPreviews() {
  if (typeof document === 'undefined') return [];
  return SCENES.map((scene) => {
    const canvas = document.createElement('canvas');
    canvas.width = 606;
    canvas.height = 548;
    const c = canvas.getContext('2d');
    c.save();
    c.beginPath();
    c.rect(0, 0, 606, 548);
    c.clip();
    // A fresh clock so every preview shows the same composed moment.
    scene.paint(c, () => false, 0);
    c.restore();
    return canvas;
  });
}

// ---- title backdrop -----------------------------------------------------------------

const TITLE_STARS = (() => {
  const rnd = createRandom(4242);
  const list = [];
  for (let i = 0; i < 90; i++) {
    list.push({
      x: rnd() * 1280,
      y: rnd() * 520,
      r: 0.7 + rnd() * 1.7,
      a: 0.15 + rnd() * 0.5,
      ph: rnd() * TAU,
      warm: rnd() > 0.75,
    });
  }
  return list;
})();

const TITLE_MOTES = (() => {
  const rnd = createRandom(808);
  const list = [];
  for (let i = 0; i < 16; i++) {
    list.push({
      x: 40 + rnd() * 1200,
      y: 40 + rnd() * 600,
      r: 3 + rnd() * 6,
      ph: rnd() * TAU,
      speed: 0.25 + rnd() * 0.4,
      drift: 14 + rnd() * 22,
      color: rnd() > 0.5 ? COLORS.gold : COLORS.mint,
    });
  }
  return list;
})();

function drawTitleBackdrop(ctx, clock) {
  fillRect(ctx, 0, 0, 1280, 720, linear(ctx, 0, 0, 0, 720, [
    [0, '#080a26'],
    [0.35, '#131040'],
    [0.68, '#241a5c'],
    [1, '#120f36'],
  ]));

  // Colour washes
  const washes = [
    [640, 90, 460, COLORS.gold, 0.16],
    [140, 520, 420, COLORS.teal, 0.1],
    [1140, 480, 460, COLORS.violet, 0.16],
    [420, 250, 320, COLORS.rose, 0.06],
  ];
  for (const [x, y, r, color, alpha] of washes) {
    const g = ctx.createRadialGradient(x, y, 8, x, y, r);
    g.addColorStop(0, withAlpha(color, alpha));
    g.addColorStop(1, withAlpha(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  }

  // Stars
  for (const s of TITLE_STARS) {
    const tw = 0.6 + 0.4 * Math.sin(clock * 1.3 + s.ph);
    circle(ctx, s.x, s.y, s.r, withAlpha(s.warm ? '#ffe8c0' : '#e2e8ff', s.a * tw));
  }
  // A few four-point sparkles high in the sky
  for (const [x, y, r, ph] of [[118, 66, 8, 0.2], [286, 40, 6, 1.9], [978, 52, 7, 3.2], [1196, 128, 9, 4.1], [70, 168, 5.5, 5.4], [1050, 148, 5, 2.6]]) {
    sparkle(ctx, x, y, r * (0.75 + 0.25 * Math.sin(clock * 1.8 + ph)), '#fff4dc', 0.8, 0);
  }

  // Rolling hills at the bottom
  polygon(ctx, [[0, 664], [120, 646], [270, 668], [430, 650], [640, 674], [850, 652], [1010, 670], [1160, 644], [1280, 660], [1280, 720], [0, 720]], linear(ctx, 0, 640, 0, 720, [
    [0, '#1d1a52'],
    [1, '#0b0a26'],
  ]));
  polygon(ctx, [[0, 688], [180, 672], [360, 692], [560, 676], [760, 696], [980, 678], [1160, 694], [1280, 682], [1280, 720], [0, 720]], '#0a0922');

  // Pines framing the corners
  pineTree(ctx, 34, 700, 118, 30, '#122448', null, '#1a1232');
  pineTree(ctx, 76, 706, 86, 24, '#16294e', null, '#1a1232');
  pineTree(ctx, 1224, 704, 108, 30, '#122448', null, '#1a1232');
  pineTree(ctx, 1180, 710, 78, 22, '#16294e', null, '#1a1232');

  // Little lanterns on posts at the canvas edges
  for (const lx of [64, 1216]) {
    const flick = 0.86 + 0.14 * Math.sin(clock * 4.2 + lx);
    line(ctx, lx, 694, lx, 664, '#2a1c44', 5);
    glow(ctx, lx, 654, 46 * flick, COLORS.gold, 0.38);
    fillRoundRect(ctx, lx - 9, 644, 18, 20, 4, '#1c1434', withAlpha(COLORS.gold, 0.8), 1.6);
    fillRoundRect(ctx, lx - 6, 647, 12, 14, 2.5, '#ffd676');
    fillRoundRect(ctx, lx - 10, 640, 20, 5, 2, '#2a1c44');
    circle(ctx, lx, 655, 2.6, '#fff6d0');
  }

  // Drifting warm motes
  for (const m of TITLE_MOTES) {
    const x = m.x + Math.sin(clock * m.speed + m.ph) * m.drift;
    const y = m.y + Math.cos(clock * m.speed * 0.7 + m.ph) * m.drift * 0.6;
    const a = 0.1 + 0.12 * (0.5 + 0.5 * Math.sin(clock * 1.6 + m.ph));
    glow(ctx, x, y, m.r * 4.5, m.color, a);
    circle(ctx, x, y, m.r * 0.42, withAlpha(m.color, 0.55));
  }

  // Vignette
  const v = ctx.createRadialGradient(640, 360, 280, 640, 360, 780);
  v.addColorStop(0, 'rgba(4, 4, 18, 0)');
  v.addColorStop(1, 'rgba(4, 4, 18, 0.6)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 720);
}

function drawTitleLockup(ctx, clock) {
  const baseY = 102;
  ctx.save();
  ctx.font = `700 90px ${FONTS.display}`;
  const word = 'Oddwood';
  const wordW = ctx.measureText(word).width;
  const total = 66 + wordW;
  const left = 640 - total / 2;

  // warm halo behind the lockup
  const g = ctx.createRadialGradient(640, 72, 10, 640, 72, 300);
  g.addColorStop(0, withAlpha(COLORS.gold, 0.2));
  g.addColorStop(1, withAlpha(COLORS.gold, 0));
  ctx.fillStyle = g;
  ctx.fillRect(300, -60, 680, 320);

  drawLanternMark(ctx, left + 28, baseY - 34, 1.65, true);

  const grad = ctx.createLinearGradient(0, baseY - 74, 0, baseY + 4);
  grad.addColorStop(0, '#fffbea');
  grad.addColorStop(0.55, COLORS.cream);
  grad.addColorStop(1, '#ffd281');
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = grad;
  ctx.shadowColor = 'rgba(4, 4, 20, 0.6)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 6;
  ctx.fillText(word, left + 64, baseY);
  ctx.shadowColor = 'transparent';
  ctx.restore();

  // Tagline with flanking lines
  ctx.save();
  ctx.font = `800 13px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tag = 'S P O T   T H E   D I F F E R E N C E';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(tag, 640, 138);
  const tw = ctx.measureText(tag).width;
  const lineY = 138;
  line(ctx, 640 - tw / 2 - 78, lineY, 640 - tw / 2 - 18, lineY, withAlpha(COLORS.gold, 0.45), 1.6);
  line(ctx, 640 + tw / 2 + 18, lineY, 640 + tw / 2 + 78, lineY, withAlpha(COLORS.gold, 0.45), 1.6);
  sparkle(ctx, 640 - tw / 2 - 90, lineY, 5, COLORS.gold, 0.8, 0.4);
  sparkle(ctx, 640 + tw / 2 + 90, lineY, 5, COLORS.gold, 0.8, 0.4);

  ctx.font = `600 15.5px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.86);
  ctx.fillText('Five hand-painted worlds. Every tiny detail counts.', 640, 168);
  ctx.restore();
}

function fitFont(ctx, text, weight, family, startSize, maxWidth) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > 9 && ctx.measureText(text).width > maxWidth) {
    size -= 0.5;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function drawSceneCard(ctx, index, state, previews, clock) {
  const rect = sceneCardRect(index);
  const scene = SCENES[index];
  const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
  const selected = state.titleCard === index;
  const hovered = state.pointer.inside && pointInRect(state.pointer.x, state.pointer.y, rect);
  const lift = selected ? -7 + Math.sin(clock * 2.3) * 2.2 : hovered ? -3 : 0;
  const x = rect.x;
  const y = rect.y + lift;
  const w = rect.width;
  const h = rect.height;
  const preview = previews[index];

  ctx.save();
  // drop shadow
  ctx.save();
  ctx.shadowColor = selected ? withAlpha(COLORS.gold, 0.4) : 'rgba(0, 0, 0, 0.5)';
  ctx.shadowBlur = selected ? 34 : 22;
  ctx.shadowOffsetY = selected ? 14 : 9;
  ctx.fillStyle = '#141238';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 20);
  ctx.fill();
  ctx.restore();

  // card body
  fillRoundRect(ctx, x, y, w, h, 20, linear(ctx, 0, y, 0, y + h, [
    [0, selected ? '#2a2462' : '#211c52'],
    [0.55, '#191644'],
    [1, '#121033'],
  ]), selected ? COLORS.gold : hovered ? withAlpha(COLORS.cream, 0.5) : COLORS.cardLine, selected ? 3 : 1.6);

  if (selected) {
    ctx.save();
    ctx.strokeStyle = withAlpha(COLORS.gold, 0.22 + 0.08 * Math.sin(clock * 3));
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 23);
    ctx.stroke();
    ctx.restore();
  }

  // thumbnail with cover-crop from the 606x548 preview
  const tx = x + 8;
  const ty = y + 8;
  const tw = w - 16;
  const th = 146;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(tx, ty, tw, th, 13);
  ctx.clip();
  fillRect(ctx, tx, ty, tw, th, '#0c0b26');
  if (preview) {
    const srcH = (606 * th) / tw;
    const srcY = (548 - srcH) / 2;
    ctx.drawImage(preview, 0, srcY, 606, srcH, tx, ty, tw, th);
  }
  // soft vignette at the bottom of the thumbnail
  fillRect(ctx, tx, ty + th - 44, tw, 44, linear(ctx, 0, ty + th - 44, 0, ty + th, [
    [0, 'rgba(10, 9, 30, 0)'],
    [1, 'rgba(10, 9, 30, 0.6)'],
  ]));
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = withAlpha(COLORS.cream, 0.24);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(tx, ty, tw, th, 13);
  ctx.stroke();
  ctx.restore();

  // scene number badge
  circle(ctx, tx + 17, ty + 17, 12, 'rgba(10, 9, 30, 0.78)', withAlpha(COLORS.cream, 0.3), 1.2);
  ctx.save();
  ctx.font = `800 12px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(String(index + 1), tx + 17, ty + 17.5);
  ctx.restore();

  // play badge appears on the selected or hovered card
  if (selected || hovered) {
    const s = selected ? 1 + 0.06 * Math.sin(clock * 4.5) : 1;
    const bx = tx + tw - 18;
    const by = ty + 18;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(s, s);
    circle(ctx, 0, 0, 14, radial(ctx, -4, -5, 1, 0, 0, 15, [
      [0, '#fff0b8'],
      [0.55, COLORS.gold],
      [1, COLORS.goldDeep],
    ]), '#6e3a12', 1.8);
    ctx.fillStyle = '#2a1a34';
    ctx.beginPath();
    ctx.moveTo(-3.5, -6);
    ctx.lineTo(6.5, 0);
    ctx.lineTo(-3.5, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // difficulty pill
  const pillText = `${scene.difficulty.toUpperCase()}  ·  ${scene.diffs.length} SPOTS`;
  ctx.save();
  fitFont(ctx, pillText, '800', FONTS.ui, 10, w - 28);
  drawPill(ctx, x + w / 2, y + 176, pillText, {
    size: 10,
    color: accent,
    bg: withAlpha(accent, 0.14),
    border: withAlpha(accent, 0.45),
    padX: 10,
    padY: 4.5,
  });
  ctx.restore();

  // title, blurb, meta
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  fitFont(ctx, scene.title, '700', FONTS.display, 20, w - 22);
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(scene.title, x + w / 2, y + 204);

  fitFont(ctx, scene.blurb, '600', FONTS.ui, 11.5, w - 24);
  ctx.fillStyle = withAlpha(COLORS.cream, 0.66);
  ctx.fillText(scene.blurb, x + w / 2, y + 226);

  ctx.font = `800 10.5px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(accent, 0.92);
  ctx.fillText(`${scene.timeLimit}s  ·  Find all ${scene.diffs.length}`, x + w / 2, y + 250);
  ctx.restore();

  ctx.restore();
  return lift;
}

function drawHowToStrip(ctx) {
  const x = 120;
  const y = 578;
  const w = 1040;
  const h = 76;
  fillRoundRect(ctx, x, y, w, h, 18, 'rgba(14, 12, 40, 0.78)', COLORS.cardLine, 1.5);
  fillRoundRect(ctx, x + 8, y + 4, w - 16, 16, 10, withAlpha('#ffffff', 0.04));

  const cols = [
    { label: 'SPOT', desc: 'Click any difference in either picture' },
    { label: 'MOVE & CHECK', desc: 'Arrows + Space  ·  Tab swaps picture' },
    { label: 'HINT', desc: 'H key  ·  3 per scene  ·  costs 8 seconds' },
    { label: 'COMBO & MISS', desc: 'Chain finds in 4s  ·  wrong click −3s' },
  ];
  const colW = w / cols.length;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  cols.forEach((col, i) => {
    const cx = x + colW * (i + 0.5);
    if (i > 0) {
      line(ctx, x + colW * i, y + 16, x + colW * i, y + h - 16, withAlpha(COLORS.cream, 0.1), 1.4);
    }
    ctx.font = `800 11px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(col.label, cx, y + 23);
    ctx.font = `600 12.5px ${FONTS.ui}`;
    ctx.fillStyle = withAlpha(COLORS.cream, 0.84);
    ctx.fillText(col.desc, cx, y + 47);
  });
  ctx.restore();
}

export function drawTitleScreen(ctx, state, clock, previews) {
  drawTitleBackdrop(ctx, clock);
  drawTitleLockup(ctx, clock);

  for (let i = 0; i < SCENES.length; i++) {
    drawSceneCard(ctx, i, state, previews, clock);
  }

  // Begin button
  const p = state.pointer;
  const hovered = p.inside && pointInRect(p.x, p.y, TITLE.begin);
  const pulse = 0.5 + 0.5 * Math.sin(clock * 2.6);
  const chosen = SCENES[state.titleCard] || SCENES[0];
  const sub = state.titleCard === 0 ? 'Start with Scene 1 of 5' : `Start with ${chosen.title}`;
  drawButton(ctx, TITLE.begin, 'Begin Adventure', {
    kind: 'primary',
    hovered,
    size: 23,
    sub,
    pulse: hovered ? 1 : pulse * 0.55,
  });

  drawHowToStrip(ctx);

  // Footer: best run + keyboard hints
  ctx.save();
  ctx.textBaseline = 'middle';
  const footerY = 688;
  if (state.best.score > 0) {
    ctx.textAlign = 'left';
    drawStar(ctx, 132, footerY, 7, 5, 0.46, -Math.PI / 2, COLORS.gold);
    ctx.font = `700 13px ${FONTS.ui}`;
    ctx.fillStyle = withAlpha(COLORS.cream, 0.72);
    ctx.fillText('Best run', 148, footerY + 0.5);
    ctx.font = `800 15px ${FONTS.digits}`;
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(String(state.best.score), 222, footerY + 0.5);
  } else {
    ctx.textAlign = 'left';
    drawLanternMark(ctx, 132, footerY - 2, 0.55, false);
    ctx.font = `600 13px ${FONTS.ui}`;
    ctx.fillStyle = withAlpha(COLORS.cream, 0.62);
    ctx.fillText('No best run yet — the lanterns are waiting.', 152, footerY + 0.5);
  }
  ctx.textAlign = 'right';
  ctx.font = `600 12.5px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.56);
  ctx.fillText('← → choose scene  ·  1–5 jump  ·  Enter play  ·  M sound', 1148, footerY + 0.5);
  ctx.restore();
}

// ---- overlays -----------------------------------------------------------------------

function drawOverlayCard(ctx, rect, { accent = COLORS.gold, glowColor = null } = {}) {
  const { x, y, width: w, height: h } = rect;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = '#17143c';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 26);
  ctx.fill();
  ctx.restore();

  fillRoundRect(ctx, x, y, w, h, 26, linear(ctx, 0, y, 0, y + h, [
    [0, '#262059'],
    [0.5, '#1a1745'],
    [1, '#131033'],
  ]), withAlpha(accent, 0.6), 2.2);
  // top gloss
  fillRoundRect(ctx, x + 16, y + 6, w - 32, 22, 14, withAlpha('#ffffff', 0.06));
  // inner warm glow behind the badge
  const g = ctx.createRadialGradient(x + w / 2, y + 46, 4, x + w / 2, y + 46, 170);
  g.addColorStop(0, withAlpha(glowColor || accent, 0.24));
  g.addColorStop(1, withAlpha(glowColor || accent, 0));
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 26);
  ctx.clip();
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, 220);
  ctx.restore();
}

function drawOverlayButtons(ctx, state, { primarySub = null } = {}) {
  const p = state.pointer;
  for (const btn of overlayButtons(state.phase)) {
    const hovered = p.inside && pointInRect(p.x, p.y, btn.rect);
    const isPrimary = btn.kind === 'primary';
    drawButton(ctx, btn.rect, btn.label, {
      kind: isPrimary ? 'primary' : 'ghost',
      hovered,
      size: btn.rect.height <= 54 ? 17 : 18,
      sub: isPrimary && primarySub ? primarySub : null,
      pulse: isPrimary ? (hovered ? 1 : 0.35 + 0.35 * Math.sin(state.clock * 2.8)) : 0,
    });
  }
}

function drawDivider(ctx, x0, x1, y) {
  fillRect(ctx, x0, y, x1 - x0, 1.5, withAlpha(COLORS.cream, 0.12));
}

function drawClearedOverlay(ctx, state) {
  const card = OVERLAY.clear.card;
  const info = state.clearedInfo;
  const cx = card.x + card.width / 2;
  drawOverlayCard(ctx, card, { accent: COLORS.mint, glowColor: COLORS.mint });

  // badge
  const by = card.y + 48;
  glow(ctx, cx, by, 54, COLORS.mint, 0.4);
  circle(ctx, cx, by, 29, radial(ctx, cx - 9, by - 10, 2, cx, by, 31, [
    [0, '#d8fff0'],
    [0.5, COLORS.mint],
    [1, '#2aa888'],
  ]), '#0f5a4a', 2.4);
  drawCheck(ctx, cx, by + 1, 12, '#0f3a34', 4.6);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 38px ${FONTS.display}`;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText('Scene Clear!', cx, card.y + 106);
  ctx.font = `700 12.5px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`${state.scene.title.toUpperCase()}  ·  ALL ${state.totalDiffs} SPOTTED`, cx, card.y + 138);
  drawDivider(ctx, card.x + 48, card.x + card.width - 48, card.y + 158);

  // breakdown
  const lx = card.x + 54;
  const rx = card.x + card.width - 54;
  ctx.font = `600 14px ${FONTS.ui}`;
  ctx.textAlign = 'left';
  const row = (label, value, yy, bold = false) => {
    ctx.textAlign = 'left';
    ctx.font = `${bold ? 700 : 600} 14.5px ${FONTS.ui}`;
    ctx.fillStyle = bold ? COLORS.cream : withAlpha(COLORS.cream, 0.74);
    ctx.fillText(label, lx, yy);
    ctx.textAlign = 'right';
    ctx.font = `800 ${bold ? 20 : 15}px ${FONTS.digits}`;
    ctx.fillStyle = bold ? COLORS.gold : COLORS.cream;
    ctx.fillText(value, rx, yy);
  };
  row(`Finds  (${state.totalDiffs} × combo)`, `+${info.sceneBase}`, card.y + 182);
  row(`Time bonus  (${Math.floor(info.timeLeft)}s left × 5)`, `+${info.timeBonus}`, card.y + 205);
  row(`Hint bonus  (${info.hintsLeft} saved × 40)`, `+${info.hintBonus}`, card.y + 228);
  drawDivider(ctx, lx, rx, card.y + 243);
  row('Run score', String(state.score), card.y + 264, true);
  ctx.restore();

  const next = SCENES[state.sceneIndex + 1];
  drawOverlayButtons(ctx, state, { primarySub: next ? `Next: ${next.title}` : null });

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 12.5px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.55);
  ctx.fillText('Press Enter or click Next Scene', cx, card.y + card.height + 22);
  ctx.restore();
}

function drawTimeUpOverlay(ctx, state) {
  const card = OVERLAY.timeup.card;
  const cx = card.x + card.width / 2;
  drawOverlayCard(ctx, card, { accent: COLORS.coral, glowColor: COLORS.coral });

  const by = card.y + 48;
  glow(ctx, cx, by, 54, COLORS.coral, 0.42);
  circle(ctx, cx, by, 29, radial(ctx, cx - 9, by - 10, 2, cx, by, 31, [
    [0, '#ffd0c0'],
    [0.5, COLORS.coral],
    [1, '#c23c3c'],
  ]), '#6e2024', 2.4);
  // clock hands on the badge
  ctx.save();
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, by);
  ctx.lineTo(cx, by - 12);
  ctx.moveTo(cx, by);
  ctx.lineTo(cx + 9, by + 5);
  ctx.stroke();
  circle(ctx, cx, by, 3.2, COLORS.cream);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 38px ${FONTS.display}`;
  ctx.fillStyle = '#ffe4dc';
  ctx.fillText("Time's Up!", cx, card.y + 106);
  ctx.font = `700 12.5px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.coral;
  ctx.fillText(`${state.scene.title.toUpperCase()}  ·  ${state.foundCount} OF ${state.totalDiffs} FOUND`, cx, card.y + 138);
  drawDivider(ctx, card.x + 48, card.x + card.width - 48, card.y + 158);

  // pips showing found vs missing
  const n = state.totalDiffs;
  const pipW = 14;
  const gap = 8;
  const totalW = n * pipW + (n - 1) * gap;
  const startX = cx - totalW / 2;
  for (let i = 0; i < n; i++) {
    const px = startX + i * (pipW + gap);
    if (state.found[i]) fillRoundRect(ctx, px, card.y + 178, pipW, pipW, 4, COLORS.gold);
    else fillRoundRect(ctx, px, card.y + 178, pipW, pipW, 4, withAlpha(COLORS.coral, 0.14), withAlpha(COLORS.coral, 0.6), 1.4);
  }

  ctx.font = `600 14.5px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.8);
  ctx.fillText(`So close! ${state.totalDiffs - state.foundCount} ${state.totalDiffs - state.foundCount === 1 ? 'difference was' : 'differences were'} still hiding.`, cx, card.y + 228);
  ctx.font = `600 13px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.56);
  ctx.fillText('Retry the scene to keep your run going.', cx, card.y + 254);
  ctx.restore();

  drawOverlayButtons(ctx, state);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 12.5px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.55);
  ctx.fillText('Press Enter to retry', cx, card.y + card.height + 22);
  ctx.restore();
}

function drawPausedOverlay(ctx, state) {
  const card = OVERLAY.pause.card;
  const cx = card.x + card.width / 2;
  drawOverlayCard(ctx, card, { accent: COLORS.gold });

  const by = card.y + 48;
  glow(ctx, cx, by, 48, COLORS.gold, 0.34);
  circle(ctx, cx, by, 28, radial(ctx, cx - 9, by - 10, 2, cx, by, 30, [
    [0, '#fff0b8'],
    [0.5, COLORS.gold],
    [1, COLORS.goldDeep],
  ]), '#6e3a12', 2.2);
  fillRoundRect(ctx, cx - 10, by - 11, 7, 22, 2.5, '#2a1a34');
  fillRoundRect(ctx, cx + 3, by - 11, 7, 22, 2.5, '#2a1a34');

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 36px ${FONTS.display}`;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText('Paused', cx, card.y + 104);
  ctx.font = `700 12.5px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(`${state.scene.title.toUpperCase()}  ·  ${state.foundCount} OF ${state.totalDiffs} SPOTTED`, cx, card.y + 134);
  ctx.font = `600 13px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.62);
  ctx.fillText('Take a breath — the lanterns will wait.', cx, card.y + 160);
  ctx.restore();

  drawOverlayButtons(ctx, state);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 12.5px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.55);
  ctx.fillText('Esc resumes  ·  M toggles sound', cx, card.y + card.height - 22);
  ctx.restore();
}

function drawFinaleOverlay(ctx, state) {
  const card = OVERLAY.finale.card;
  const cx = card.x + card.width / 2;
  const info = state.finaleInfo;
  drawOverlayCard(ctx, card, { accent: COLORS.gold });

  // Star badge
  const by = card.y + 48;
  glow(ctx, cx, by, 62, COLORS.gold, 0.48);
  for (const [a, len] of [[-2.5, 34], [-0.64, 34]]) {
    ctx.save();
    ctx.translate(cx, by);
    ctx.rotate(a);
    polygon(ctx, [[0, 22], [len, 26], [len - 4, 33], [0, 34]], COLORS.gold);
    ctx.restore();
  }
  circle(ctx, cx, by, 31, radial(ctx, cx - 9, by - 10, 2, cx, by, 33, [
    [0, '#fff4c8'],
    [0.45, COLORS.gold],
    [1, COLORS.goldDeep],
  ]), '#6e3a12', 2.4);
  drawStar(ctx, cx, by, 17, 5, 0.46, -Math.PI / 2, '#fff8e0', '#8a5220', 1.6);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 12px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('ALL FIVE SCENES CLEARED', cx, by + 46);
  ctx.font = `700 42px ${FONTS.display}`;
  ctx.fillStyle = COLORS.cream;
  ctx.fillText('Oddwood Complete!', cx, by + 80);

  // Rank
  const rank = info ? info.rank : { title: '', note: '' };
  ctx.font = `700 24px ${FONTS.display}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(rank.title, cx, by + 112);
  const rw = ctx.measureText(rank.title).width;
  sparkle(ctx, cx - rw / 2 - 18, by + 112, 7, COLORS.gold, 0.9, 0.4);
  sparkle(ctx, cx + rw / 2 + 18, by + 112, 7, COLORS.gold, 0.9, 0.4);
  ctx.font = `600 13px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.64);
  ctx.fillText(rank.note, cx, by + 136);
  drawDivider(ctx, card.x + 44, card.x + card.width - 44, by + 152);

  // Score columns
  const leftCx = 430;
  const rx = card.x + card.width - 54;
  const lx = 548;
  const rowY = by + 176;
  ctx.font = `800 10.5px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('FINAL SCORE', leftCx, rowY);
  ctx.font = `800 46px ${FONTS.digits}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(String(state.score), leftCx, rowY + 38);
  if (state.newBest) {
    drawPill(ctx, leftCx, rowY + 70, 'NEW BEST!', {
      size: 10,
      color: COLORS.mint,
      bg: withAlpha(COLORS.mint, 0.14),
      border: withAlpha(COLORS.mint, 0.5),
      padX: 10,
      padY: 4,
    });
  } else {
    ctx.font = `600 12.5px ${FONTS.ui}`;
    ctx.fillStyle = withAlpha(COLORS.cream, 0.6);
    ctx.fillText(`Best run ${state.best.score}`, leftCx, rowY + 70);
  }

  line(ctx, 522, rowY - 12, 522, rowY + 86, withAlpha(COLORS.cream, 0.12), 1.4);

  const breakdown = [
    ['Find points', info ? info.totalBase : 0],
    ['Time bonus', info ? info.totalTime : 0],
    ['Hint bonus', info ? info.totalHint : 0],
  ];
  breakdown.forEach(([label, value], i) => {
    const yy = rowY + i * 26;
    ctx.textAlign = 'left';
    ctx.font = `600 14px ${FONTS.ui}`;
    ctx.fillStyle = withAlpha(COLORS.cream, 0.74);
    ctx.fillText(label, lx, yy);
    ctx.textAlign = 'right';
    ctx.font = `800 15px ${FONTS.digits}`;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText(`+${value}`, rx, yy);
  });
  ctx.textAlign = 'left';
  ctx.font = `600 12px ${FONTS.ui}`;
  ctx.fillStyle = withAlpha(COLORS.cream, 0.54);
  ctx.fillText(`Hints used ${state.runStats.hints}  ·  Missed clicks ${state.runStats.misses}`, lx, rowY + 78);
  ctx.textAlign = 'center';

  // Scene result chips
  const chipsY = rowY + 114;
  drawDivider(ctx, card.x + 44, card.x + card.width - 44, chipsY - 16);
  const results = state.sceneResults;
  const chipW = 132;
  const chipGap = 10;
  const chipH = 58;
  const totalChipW = results.length * chipW + (results.length - 1) * chipGap;
  const chipX0 = cx - totalChipW / 2;
  results.forEach((res, i) => {
    const px = chipX0 + i * (chipW + chipGap);
    const accent = CARD_ACCENTS[res.index % CARD_ACCENTS.length];
    fillRoundRect(ctx, px, chipsY, chipW, chipH, 13, withAlpha(accent, 0.08), withAlpha(accent, 0.32), 1.4);
    ctx.font = `800 10px ${FONTS.ui}`;
    ctx.fillStyle = accent;
    ctx.fillText(fitLabel(ctx, res.title, chipW - 14), px + chipW / 2, chipsY + 15);
    ctx.font = `800 17px ${FONTS.digits}`;
    ctx.fillStyle = COLORS.cream;
    ctx.fillText(String(res.total), px + chipW / 2, chipsY + 33);
    ctx.font = `600 9.5px ${FONTS.ui}`;
    ctx.fillStyle = withAlpha(COLORS.cream, 0.5);
    ctx.fillText(`${res.misses} missed · ${res.hints} hint${res.hints === 1 ? '' : 's'}`, px + chipW / 2, chipsY + 48);
  });
  ctx.restore();

  drawOverlayButtons(ctx, state);
}

/** Shrink a title in the current font until it fits maxWidth; leaves font at the fitting size. */
function fitLabel(ctx, text, maxWidth) {
  let size = 10;
  ctx.font = `800 ${size}px ${FONTS.ui}`;
  while (size > 7.5 && ctx.measureText(text).width > maxWidth) {
    size -= 0.25;
    ctx.font = `800 ${size}px ${FONTS.ui}`;
  }
  return text;
}

export function drawOverlayScreen(ctx, state, clock) {
  // dim everything behind the overlay
  fillRect(ctx, 0, 0, 1280, 720, state.phase === 'finale' ? 'rgba(6, 5, 22, 0.62)' : 'rgba(6, 5, 22, 0.68)');
  // a few gently drifting sparks behind the card
  ctx.save();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + clock * 0.06;
    const x = 640 + Math.cos(a) * (330 + (i % 3) * 26);
    const y = 360 + Math.sin(a) * (230 + (i % 2) * 20);
    sparkle(ctx, x, y, 5 + (i % 3) * 2, i % 2 ? COLORS.gold : COLORS.mint, 0.25 + 0.2 * Math.sin(clock * 2 + i), clock * 0.2);
  }
  ctx.restore();

  if (state.phase === 'cleared') drawClearedOverlay(ctx, state);
  else if (state.phase === 'timeup') drawTimeUpOverlay(ctx, state);
  else if (state.phase === 'paused') drawPausedOverlay(ctx, state);
  else if (state.phase === 'finale') drawFinaleOverlay(ctx, state);
}
