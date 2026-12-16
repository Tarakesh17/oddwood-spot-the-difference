// widgets.js — small reusable canvas widgets shared by the HUD and the full-screen
// overlays: the Oddwood lantern mark, buttons, key caps, check marks and time formatting.

import { COLORS, FONTS } from './config.js';
import { TAU, circle, clamp, drawFlame, fillRoundRect, linear, radial, withAlpha } from './art/toolkit.js';

/** "1:05" style clock. Sub-minute values still show the leading zero minutes: "0:42". */
export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

/** A crisp tick mark centred on (x, y) with half-size `s`. */
export function drawCheck(ctx, x, y, s, color = COLORS.ink, lw = 2.4) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y + s * 0.05);
  ctx.lineTo(x - s * 0.28, y + s * 0.72);
  ctx.lineTo(x + s, y - s * 0.62);
  ctx.stroke();
  ctx.restore();
}

/** Little hanging lantern mark used beside the wordmark and on cards. */
export function drawLanternMark(ctx, cx, cy, s = 1, glow = true) {
  if (glow) {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 30 * s);
    g.addColorStop(0, withAlpha(COLORS.gold, 0.42));
    g.addColorStop(1, withAlpha(COLORS.gold, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 30 * s, 0, TAU);
    ctx.fill();
  }
  // hanging ring
  ctx.save();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.arc(cx, cy - 15 * s, 4.2 * s, 0, TAU);
  ctx.stroke();
  ctx.restore();
  // cap
  fillRoundRect(ctx, cx - 8 * s, cy - 12 * s, 16 * s, 5 * s, 2 * s, COLORS.gold);
  // glass body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 10 * s, cy - 7 * s);
  ctx.lineTo(cx + 10 * s, cy - 7 * s);
  ctx.quadraticCurveTo(cx + 12 * s, cy + 5 * s, cx + 7 * s, cy + 12 * s);
  ctx.lineTo(cx - 7 * s, cy + 12 * s);
  ctx.quadraticCurveTo(cx - 12 * s, cy + 5 * s, cx - 10 * s, cy - 7 * s);
  ctx.closePath();
  ctx.fillStyle = radial(ctx, cx - 2 * s, cy - 1 * s, 1 * s, cx, cy + 2 * s, 15 * s, [
    [0, '#fffbe8'],
    [0.45, COLORS.gold],
    [1, COLORS.goldDeep],
  ]);
  ctx.fill();
  ctx.strokeStyle = withAlpha('#6e3a12', 0.75);
  ctx.lineWidth = 1.6 * s;
  ctx.stroke();
  ctx.restore();
  // tiny flame
  drawFlame(ctx, cx, cy + 9 * s, 13 * s, 8 * s, '#ff9a3c', '#fff6c8', 0.4);
  // base
  fillRoundRect(ctx, cx - 7 * s, cy + 11 * s, 14 * s, 4.5 * s, 2 * s, '#c9892e');
}

/**
 * The Oddwood brand lockup.
 * align 'left' anchors x at the icon's left edge; align 'center' centres the whole lockup on x.
 */
export function drawBrand(ctx, x, y, scale = 1, align = 'left') {
  ctx.save();
  ctx.font = `700 ${31 * scale}px ${FONTS.display}`;
  const word = 'Oddwood';
  const wordW = ctx.measureText(word).width;
  const blockW = 46 * scale + wordW;
  const left = align === 'center' ? x - blockW / 2 : x;
  drawLanternMark(ctx, left + 16 * scale, y + 22 * scale, 1.02 * scale, scale > 1);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.cream;
  ctx.fillText(word, left + 46 * scale, y + 29 * scale);
  ctx.font = `700 ${9.5 * scale}px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.gold;
  ctx.fillText('S P O T   T H E   D I F F E R E N C E', left + 48 * scale, y + 45 * scale);
  ctx.restore();
  return blockW;
}

/** A tiny rounded key cap, e.g. [Space] or [H]. Returns its width. */
export function drawKeyCap(ctx, x, y, label, { size = 11, color = COLORS.cream, fill = null, height = 20 } = {}) {
  ctx.save();
  ctx.font = `700 ${size}px ${FONTS.ui}`;
  const tw = ctx.measureText(label).width;
  const w = Math.max(height, tw + 12);
  fillRoundRect(ctx, x, y, w, height, 5, fill || withAlpha(COLORS.cream, 0.1), withAlpha(color, 0.45), 1.2);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + height / 2 + 0.5);
  ctx.restore();
  return w;
}

/**
 * One button in the Oddwood style.
 * kind: 'primary' (gold call-to-action), 'ghost' (quiet outlined), 'soft' (dark HUD chip).
 */
export function drawButton(ctx, rect, label, opts = {}) {
  const {
    kind = 'primary',
    hovered = false,
    active = false,
    disabled = false,
    size = 18,
    pulse = 0,
    sub = null,
  } = opts;
  const { x, y, width: w, height: h } = rect;
  const lift = hovered && !disabled ? -1.5 : 0;
  const alpha = disabled ? 0.5 : 1;

  ctx.save();
  ctx.globalAlpha = alpha;

  if (kind === 'primary') {
    // soft halo
    if (hovered || pulse > 0) {
      const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 4, x + w / 2, y + h / 2, w * 0.62);
      g.addColorStop(0, withAlpha(COLORS.gold, 0.32 + pulse * 0.18));
      g.addColorStop(1, withAlpha(COLORS.gold, 0));
      ctx.fillStyle = g;
      fillRoundRect(ctx, x - 14, y - 12, w + 28, h + 24, 22, g);
    }
    // drop edge
    fillRoundRect(ctx, x, y + 4, w, h, 15, '#a8641a');
    fillRoundRect(ctx, x, y + lift, w, h, 15, linear(ctx, x, y, x, y + h, [
      [0, hovered ? '#ffe08a' : '#ffd666'],
      [0.55, COLORS.gold],
      [1, COLORS.goldDeep],
    ]), withAlpha('#fff4dc', 0.55), 1.5);
    // glossy top
    fillRoundRect(ctx, x + 8, y + lift + 4, w - 16, h * 0.34, 10, withAlpha('#ffffff', 0.24));
    ctx.fillStyle = '#241a3a';
    ctx.font = `800 ${size}px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + lift + h / 2 + (sub ? -7 : 1));
    if (sub) {
      ctx.font = `600 ${Math.round(size * 0.66)}px ${FONTS.ui}`;
      ctx.fillStyle = withAlpha('#241a3a', 0.8);
      ctx.fillText(sub, x + w / 2, y + lift + h / 2 + 12);
    }
  } else if (kind === 'ghost') {
    fillRoundRect(ctx, x, y, w, h, 14, hovered ? withAlpha(COLORS.cream, 0.16) : withAlpha(COLORS.cream, 0.07), hovered ? COLORS.gold : withAlpha(COLORS.cream, 0.3), 1.6);
    ctx.fillStyle = COLORS.cream;
    ctx.font = `700 ${size}px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    if (active) {
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x + 12, y + h - 6, w - 24, 3, 1.5);
      ctx.stroke();
    }
  } else {
    // 'soft' HUD chip
    const border = disabled ? withAlpha(COLORS.cream, 0.12) : hovered ? COLORS.gold : withAlpha(COLORS.cream, 0.22);
    fillRoundRect(ctx, x, y, w, h, 13, hovered && !disabled ? 'rgba(48, 42, 96, 0.92)' : 'rgba(26, 23, 58, 0.9)', border, hovered ? 2 : 1.4);
    if (hovered && !disabled) {
      fillRoundRect(ctx, x + 6, y + 3, w - 12, h * 0.32, 8, withAlpha('#ffffff', 0.08));
    }
    if (label) {
      ctx.fillStyle = disabled ? COLORS.muted : COLORS.cream;
      ctx.font = `700 ${size}px ${FONTS.ui}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    }
  }
  ctx.restore();
}

/** A soft pill label such as "SCENE 3 OF 5". */
export function drawPill(ctx, cx, cy, text, { size = 11, color = COLORS.gold, bg = 'rgba(26, 22, 60, 0.82)', padX = 12, padY = 5, border = null, align = 'center' } = {}) {
  ctx.save();
  ctx.font = `800 ${size}px ${FONTS.ui}`;
  const tw = ctx.measureText(text).width;
  const w = tw + padX * 2;
  const h = size + padY * 2;
  const x = align === 'center' ? cx - w / 2 : align === 'right' ? cx - w : cx;
  const y = cy - h / 2;
  fillRoundRect(ctx, x, y, w, h, h / 2, bg, border || withAlpha(color, 0.35), 1.2);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, cy + 0.5);
  ctx.restore();
  return w;
}

/** A rounded panel frame drawn around a clipped picture. */
export function drawPanelChrome(ctx, rect, radius, glowColor = null, glowAlpha = 0) {
  const { x, y, width: w, height: h } = rect;
  ctx.save();
  // outer frame
  ctx.beginPath();
  ctx.roundRect(x - 3, y - 3, w + 6, h + 6, radius + 3);
  ctx.strokeStyle = glowColor ? withAlpha(glowColor, 0.45 + glowAlpha * 0.5) : withAlpha(COLORS.cream, 0.28);
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // inner highlight line
  ctx.beginPath();
  ctx.roundRect(x + 1.5, y + 1.5, w - 3, h - 3, radius - 1.5);
  ctx.strokeStyle = withAlpha('#0b0a24', 0.35);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** Shared clipped-panel drawing shell: shadow, clip, translate, then callback in 606x548 space. */
export function withPanel(ctx, rect, radius, draw) {
  const { x, y, width: w, height: h } = rect;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#0a0a22';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.clip();
  ctx.translate(x, y);
  draw(ctx);
  ctx.restore();
}

export { clamp };
