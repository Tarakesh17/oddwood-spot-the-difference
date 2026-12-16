// render.js — the live playfield renderer: backdrop, top HUD (brand, scene title,
// countdown, differences-left counter), the two pictures with markers, hint ring and
// keyboard reticle, the bottom action bar, and the overlay hand-off for pause/clear/finale.

import { BAR, HUD, OVERLAY, PANELS, PANEL_SIDES, locateInPanels, pointInRect } from './layout.js';
import { COLORS, FONTS, TUNING, comboMultiplier } from './config.js';
import {
  TAU,
  circle,
  clamp,
  createRandom,
  easeOutBack,
  fillRoundRect,
  fillRect,
  linear,
  radial,
  sparkle,
  withAlpha,
} from './art/toolkit.js';
import { drawBrand, drawButton, drawCheck, drawPanelChrome, formatTime, withPanel } from './widgets.js';
import { drawTitleScreen, drawOverlayScreen } from './screens.js';

const PANEL_RADIUS = 18;

const BACKDROP_STARS = (() => {
  const rnd = createRandom(1907);
  const list = [];
  for (let i = 0; i < 70; i++) {
    list.push({
      x: rnd() * 1280,
      y: rnd() * 720,
      r: 0.6 + rnd() * 1.5,
      a: 0.08 + rnd() * 0.22,
      ph: rnd() * TAU,
    });
  }
  return list;
})();

export function createRenderer(effects) {
  return {
    draw(ctx, state, previews) {
      if (state.phase === 'title') {
        drawTitleScreen(ctx, state, state.clock, previews);
        return;
      }
      drawBackdrop(ctx, state.clock);
      if (state.scene) {
        drawTopHud(ctx, state, state.clock);
        drawPanels(ctx, state, state.clock, effects);
        drawBottomBar(ctx, state, state.clock);
      }
      const cardKey = { cleared: 'clear', timeup: 'timeup', paused: 'pause', finale: 'finale' }[state.phase];
      if (state.phase === 'paused') {
        // Paused: freeze the action, dim it (floaters included), then show the card.
        effects.drawScreen(ctx, state.clock);
        drawOverlayScreen(ctx, state, state.clock);
      } else {
        if (state.phase !== 'playing' && state.scene) {
          drawOverlayScreen(ctx, state, state.clock);
        }
        // Floaters sit on top of everything; confetti stays out of the way of modal cards.
        effects.drawScreen(ctx, state.clock, cardKey ? OVERLAY[cardKey].card : null);
      }
    },
  };
}

// ---- backdrop -----------------------------------------------------------------------

function drawBackdrop(ctx, clock) {
  fillRect(ctx, 0, 0, 1280, 720, linear(ctx, 0, 0, 0, 720, [
    [0, '#0c0e2c'],
    [0.45, '#151238'],
    [1, '#0a0a22'],
  ]));
  // Soft coloured glows behind the HUD and panels
  const glows = [
    [110, 60, 420, COLORS.gold, 0.1],
    [1160, 80, 460, COLORS.violet, 0.13],
    [640, 700, 560, COLORS.teal, 0.07],
  ];
  for (const [x, y, r, color, alpha] of glows) {
    const g = ctx.createRadialGradient(x, y, 10, x, y, r);
    g.addColorStop(0, withAlpha(color, alpha));
    g.addColorStop(1, withAlpha(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  }
  // Drifting dust motes
  for (const s of BACKDROP_STARS) {
    const tw = 0.65 + 0.35 * Math.sin(clock * 1.1 + s.ph);
    circle(ctx, s.x, s.y, s.r, withAlpha('#dfe4ff', s.a * tw));
  }
  // Faint dotted paper texture along the bottom corners
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 7; i++) {
    const r = 120 + i * 46;
    ctx.strokeStyle = withAlpha(COLORS.cream, 0.03);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 720, r, -Math.PI / 2, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(1280, 720, r, Math.PI, -Math.PI / 2);
    ctx.stroke();
  }
  ctx.restore();
}

// ---- top HUD ------------------------------------------------------------------------

function drawTopHud(ctx, state, clock) {
  drawBrand(ctx, HUD.brand.x, HUD.brand.y, 1, 'left');

  // Scene header
  const scene = state.scene;
  const label = `SCENE ${state.sceneIndex + 1} OF 5  ·  ${scene.difficulty.toUpperCase()}`;
  ctx.save();
  ctx.font = `800 11px ${FONTS.ui}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = COLORS.gold;
  ctx.fillText(label, HUD.scene.cx, HUD.scene.labelY - 4);
  ctx.font = `700 29px ${FONTS.display}`;
  ctx.fillStyle = COLORS.cream;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  ctx.fillText(scene.title, HUD.scene.cx, HUD.scene.titleY - 4);
  ctx.restore();

  drawTimerBox(ctx, state, clock);
  drawRemainingBox(ctx, state, clock);
}

function drawTimerBox(ctx, state, clock) {
  const r = HUD.timer;
  const low = state.timeLeft <= TUNING.lowTime;
  const critical = state.timeLeft <= TUNING.criticalTime;
  const pulse = 0.5 + 0.5 * Math.sin(clock * (critical ? 10 : 5.5));

  ctx.save();
  if (low) {
    const g = ctx.createRadialGradient(r.x + r.width / 2, r.y + r.height / 2, 10, r.x + r.width / 2, r.y + r.height / 2, 150);
    g.addColorStop(0, withAlpha(COLORS.coral, 0.2 + pulse * 0.2));
    g.addColorStop(1, withAlpha(COLORS.coral, 0));
    ctx.fillStyle = g;
    ctx.fillRect(r.x - 60, r.y - 40, r.width + 120, r.height + 100);
  }
  fillRoundRect(ctx, r.x, r.y, r.width, r.height, 18, linear(ctx, 0, r.y, 0, r.y + r.height, [
    [0, low ? '#3a1a34' : '#211c4e'],
    [1, low ? '#2a1228' : '#161338'],
  ]), low ? withAlpha(COLORS.coral, 0.6 + pulse * 0.4) : COLORS.cardLine, low ? 2.2 : 1.5);

  ctx.font = `800 10.5px ${FONTS.ui}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = low ? COLORS.coral : COLORS.muted;
  ctx.fillText(low ? 'HURRY!' : 'TIME LEFT', r.x + 16, r.y + 18);

  // Big digits
  const shake = critical ? Math.sin(clock * 44) * 1.2 : 0;
  ctx.textAlign = 'center';
  ctx.font = `800 35px ${FONTS.digits}`;
  ctx.fillStyle = low ? (critical && pulse > 0.5 ? '#ff9a86' : COLORS.coral) : COLORS.cream;
  ctx.fillText(formatTime(state.timeLeft), r.x + r.width / 2 + shake, r.y + 41);

  // Time bar
  const barX = r.x + 14;
  const barY = r.y + r.height - 13;
  const barW = r.width - 28;
  fillRoundRect(ctx, barX, barY, barW, 5, 2.5, withAlpha(COLORS.cream, 0.12));
  const ratio = clamp(state.timeLeft / state.scene.timeLimit, 0, 1);
  if (ratio > 0) {
    fillRoundRect(ctx, barX, barY, Math.max(5, barW * ratio), 5, 2.5, low ? COLORS.coral : linear(ctx, barX, 0, barX + barW, 0, [
      [0, COLORS.mint],
      [1, COLORS.gold],
    ]));
  }
  ctx.restore();
}

function drawRemainingBox(ctx, state, clock) {
  const r = HUD.remaining;
  const remaining = state.totalDiffs - state.foundCount;
  ctx.save();
  fillRoundRect(ctx, r.x, r.y, r.width, r.height, 18, linear(ctx, 0, r.y, 0, r.y + r.height, [
    [0, '#211c4e'],
    [1, '#161338'],
  ]), COLORS.cardLine, 1.5);

  ctx.font = `800 10.5px ${FONTS.ui}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('DIFFERENCES LEFT', r.x + 16, r.y + 18);

  const numColor = remaining === 0 ? COLORS.mint : COLORS.cream;
  ctx.font = `800 34px ${FONTS.display}`;
  ctx.fillStyle = numColor;
  ctx.fillText(String(remaining), r.x + 16, r.y + 47);
  const numW = ctx.measureText(String(remaining)).width;
  ctx.font = `600 13px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(`of ${state.totalDiffs}`, r.x + 24 + numW, r.y + 51);

  // Pips on the right: one little lantern-light per difference
  const n = state.totalDiffs;
  const pipW = n > 10 ? 8 : 9;
  const gap = n > 10 ? 4 : 5;
  const totalW = n * pipW + (n - 1) * gap;
  const startX = r.x + r.width - 16 - totalW;
  const cy = r.y + 46;
  for (let i = 0; i < n; i++) {
    const px = startX + i * (pipW + gap);
    const found = state.found[i];
    if (found) {
      const age = clock - state.foundAt[i];
      const pop = age < 0.42 ? easeOutBack(clamp(age / 0.42, 0, 1)) : 1;
      const s = pipW * (0.9 + 0.22 * pop);
      fillRoundRect(ctx, px + pipW / 2 - s / 2, cy - s / 2, s, s, 2.5, COLORS.gold);
    } else {
      fillRoundRect(ctx, px, cy - pipW / 2, pipW, pipW, 2.5, withAlpha(COLORS.cream, 0.07), withAlpha(COLORS.cream, 0.42), 1.3);
    }
  }
  ctx.restore();
}

// ---- panels -------------------------------------------------------------------------

function drawPanels(ctx, state, clock, panelEffects) {
  const critical = state.timeLeft <= TUNING.criticalTime;
  const pulse = 0.5 + 0.5 * Math.sin(clock * 10);

  for (const side of PANEL_SIDES) {
    const rect = PANELS[side];
    const alterAll = side === 'right';
    withPanel(ctx, rect, PANEL_RADIUS, (c) => {
      state.scene.paint(c, () => alterAll, clock);
      panelEffects.drawPanel(c, side, clock);
      drawFoundMarkers(c, state, clock);
      drawHintRing(c, state, clock);
      if (state.showReticle && state.reticle.side === side) drawReticle(c, state.reticle, clock);
      if (state.pointer.inside && !state.showReticle) {
        const hit = locateInPanels(state.pointer.x, state.pointer.y);
        if (hit && hit.side === side) drawPointerRing(c, hit.sx, hit.sy, clock);
      }
    });
    drawPanelChrome(ctx, rect, PANEL_RADIUS, critical && state.phase === 'playing' ? COLORS.coral : null, pulse);
  }

  // Corner labels on the pictures: "A" / "B"
  for (const [side, letter] of [['left', 'A'], ['right', 'B']]) {
    const p = PANELS[side];
    ctx.save();
    fillRoundRect(ctx, p.x + 12, p.y + 12, 30, 26, 9, 'rgba(14, 12, 36, 0.72)', withAlpha(COLORS.cream, 0.3), 1.2);
    ctx.font = `800 13px ${FONTS.ui}`;
    ctx.fillStyle = COLORS.cream;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, p.x + 27, p.y + 26);
    ctx.restore();
  }

  if (critical && state.phase === 'playing') {
    const g = ctx.createRadialGradient(640, 360, 320, 640, 360, 760);
    g.addColorStop(0, withAlpha(COLORS.coral, 0));
    g.addColorStop(1, withAlpha(COLORS.coral, 0.12 + pulse * 0.1));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function drawFoundMarkers(ctx, state, clock) {
  for (let i = 0; i < state.totalDiffs; i++) {
    if (!state.found[i]) continue;
    const d = state.diffs[i];
    const age = clock - state.foundAt[i];
    const pop = age < 0.45 ? easeOutBack(clamp(age / 0.45, 0, 1)) : 1;
    const base = clamp(d.r * 0.78, 19, 33);
    const breathe = 1 + 0.035 * Math.sin(clock * 2.6 + i * 1.3);
    const radius = base * pop * breathe;
    if (radius <= 1) continue;

    ctx.save();
    ctx.globalAlpha = clamp(age / 0.12, 0, 1);
    // translucent mint wash inside the ring
    ctx.fillStyle = withAlpha(COLORS.mint, 0.14);
    ctx.beginPath();
    ctx.arc(d.x, d.y, radius, 0, TAU);
    ctx.fill();
    // dark under-stroke then mint ring
    ctx.strokeStyle = 'rgba(10, 9, 30, 0.62)';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(d.x, d.y, radius, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = COLORS.mint;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(d.x, d.y, radius, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = withAlpha(COLORS.cream, 0.85);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(d.x, d.y, Math.max(4, radius - 6), 0, TAU);
    ctx.stroke();
    ctx.restore();

    // Bright flash on the first frame or two after the find
    if (age < 0.24) {
      const k = 1 - age / 0.24;
      ctx.save();
      ctx.globalAlpha = k * 0.8;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 + (1 - k) * 5;
      ctx.beginPath();
      ctx.arc(d.x, d.y, base + (1 - k) * 20, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    // Check badge sitting on the upper-right of the ring
    const bx = d.x + radius * 0.82;
    const by = d.y - radius * 0.78;
    const br = 10.5 * clamp(pop, 0.4, 1.15);
    ctx.save();
    circle(ctx, bx + 1, by + 2, br + 1.5, 'rgba(10, 9, 30, 0.5)');
    circle(ctx, bx, by, br, radial(ctx, bx - br * 0.35, by - br * 0.4, 1, bx, by, br * 1.15, [
      [0, '#fff0b8'],
      [0.5, COLORS.gold],
      [1, COLORS.goldDeep],
    ]), '#6e3a12', 1.8);
    drawCheck(ctx, bx, by, br * 0.46, '#2a1a34', 2.4);
    ctx.restore();
  }
}

function drawHintRing(ctx, state, clock) {
  const hint = state.hint;
  if (!hint || state.found[hint.index]) return;
  const d = state.diffs[hint.index];
  const age = clock - hint.at;
  const remain = hint.until - clock;
  const alpha = clamp(age / 0.18, 0, 1) * clamp(remain / 0.45, 0, 1);
  if (alpha <= 0) return;
  const wave = 0.5 + 0.5 * Math.sin(clock * 7.5);
  const radius = d.r + 10 + wave * 5;

  ctx.save();
  ctx.globalAlpha = alpha;
  // soft golden spotlight
  const g = ctx.createRadialGradient(d.x, d.y, radius * 0.2, d.x, d.y, radius + 30);
  g.addColorStop(0, withAlpha(COLORS.gold, 0.24 + wave * 0.1));
  g.addColorStop(0.7, withAlpha(COLORS.gold, 0.08));
  g.addColorStop(1, withAlpha(COLORS.gold, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(d.x, d.y, radius + 30, 0, TAU);
  ctx.fill();

  // marching dashed ring with a dark backing for contrast
  ctx.setLineDash([15, 10]);
  ctx.lineDashOffset = -clock * 38;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(10, 9, 30, 0.6)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(d.x, d.y, radius, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 5.2;
  ctx.beginPath();
  ctx.arc(d.x, d.y, radius, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);

  // inner steady ring
  ctx.strokeStyle = withAlpha(COLORS.cream, 0.75);
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(d.x, d.y, Math.max(6, radius - 9), 0, TAU);
  ctx.stroke();

  // twinkle at the upper right
  const tw = 0.75 + 0.25 * Math.sin(clock * 9);
  sparkle(ctx, d.x + radius * 0.74, d.y - radius * 0.74, 8 * tw, COLORS.cream, 0.95, clock * 0.8);
  ctx.restore();
}

function drawReticle(ctx, ret, clock) {
  const pulse = 1 + 0.06 * Math.sin(clock * 6);
  const r = 15 * pulse;
  ctx.save();
  ctx.translate(ret.sx, ret.sy);
  ctx.lineCap = 'round';
  // dark outline pass
  ctx.strokeStyle = 'rgba(10, 8, 26, 0.72)';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.stroke();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.beginPath();
    ctx.moveTo(dx * (r + 4), dy * (r + 4));
    ctx.lineTo(dx * (r + 11), dy * (r + 11));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(10, 8, 26, 0.7)';
  ctx.beginPath();
  ctx.arc(0, 0, 4.6, 0, TAU);
  ctx.fill();
  // gold pass
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.stroke();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.beginPath();
    ctx.moveTo(dx * (r + 4), dy * (r + 4));
    ctx.lineTo(dx * (r + 11), dy * (r + 11));
    ctx.stroke();
  }
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(0, 0, 2.6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawPointerRing(ctx, sx, sy, clock) {
  const r = 10 + Math.sin(clock * 5) * 1;
  ctx.save();
  ctx.strokeStyle = 'rgba(10, 8, 26, 0.5)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = withAlpha(COLORS.cream, 0.85);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, r, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = withAlpha(COLORS.cream, 0.9);
  ctx.beginPath();
  ctx.arc(sx, sy, 1.8, 0, TAU);
  ctx.fill();
  ctx.restore();
}

// ---- bottom bar ---------------------------------------------------------------------

function drawBottomBar(ctx, state, clock) {
  const p = state.pointer;
  const playing = state.phase === 'playing';

  // thin divider glow
  fillRect(ctx, 24, 650, 1232, 1.5, withAlpha(COLORS.cream, 0.07));

  // Score
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `800 10.5px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.muted;
  ctx.fillText('SCORE', BAR.score.x, BAR.score.y - 4);
  ctx.font = `800 32px ${FONTS.digits}`;
  ctx.fillStyle = state.combo >= 2 ? COLORS.gold : COLORS.cream;
  ctx.fillText(String(state.score), BAR.score.x, BAR.score.y + 22);
  ctx.restore();

  // Combo chip
  if (state.combo >= 2) {
    const chip = { x: 154, y: 660, width: 172, height: 46 };
    const mult = comboMultiplier(state.combo);
    const ratio = clamp(state.comboTimer / TUNING.comboWindow, 0, 1);
    const fresh = clamp(1 - (TUNING.comboWindow - state.comboTimer) / 0.22, 0, 1);
    ctx.save();
    ctx.translate(chip.x + chip.width / 2, chip.y + chip.height / 2);
    ctx.scale(1 + fresh * 0.07, 1 + fresh * 0.07);
    ctx.translate(-(chip.x + chip.width / 2), -(chip.y + chip.height / 2));
    fillRoundRect(ctx, chip.x, chip.y, chip.width, chip.height, 14, linear(ctx, 0, chip.y, 0, chip.y + chip.height, [
      [0, 'rgba(84, 60, 24, 0.92)'],
      [1, 'rgba(46, 32, 24, 0.92)'],
    ]), withAlpha(COLORS.gold, 0.55 + fresh * 0.45), 1.8);
    ctx.font = `800 16px ${FONTS.ui}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = COLORS.gold;
    ctx.fillText(`COMBO ×${mult.toFixed(2)}`, chip.x + chip.width / 2, chip.y + 16);
    const bx = chip.x + 13;
    const bw = chip.width - 26;
    fillRoundRect(ctx, bx, chip.y + 31, bw, 5, 2.5, withAlpha(COLORS.cream, 0.14));
    fillRoundRect(ctx, bx, chip.y + 31, Math.max(4, bw * ratio), 5, 2.5, ratio < 0.3 ? COLORS.coral : COLORS.gold);
    ctx.restore();
  }

  // Legend (mouse + keyboard)
  ctx.save();
  ctx.font = `600 12.5px ${FONTS.ui}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = withAlpha(COLORS.cream, 0.62);
  ctx.fillText('Click a difference  ·  Keys: arrows, Space, Tab  ·  H hint, Esc pause', BAR.legend.x, BAR.legend.y);
  ctx.restore();

  // Hint button
  const hintDisabled = state.hintsLeft <= 0 || state.timeLeft <= TUNING.hintTimeCost;
  const hintHover = playing && pointInRect(p.x, p.y, BAR.hint);
  drawButton(ctx, BAR.hint, '', { kind: 'soft', hovered: hintHover, disabled: hintDisabled, size: 16 });
  ctx.save();
  ctx.globalAlpha = hintDisabled ? 0.55 : 1;
  ctx.font = `800 16px ${FONTS.ui}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = hintHover && !hintDisabled ? COLORS.gold : COLORS.cream;
  const hx = BAR.hint.x + 15;
  const hy = BAR.hint.y + BAR.hint.height / 2 + 1;
  ctx.fillText('Hint', hx, hy);
  ctx.font = `700 12px ${FONTS.ui}`;
  ctx.fillStyle = COLORS.coral;
  ctx.fillText(`−${TUNING.hintTimeCost}s`, hx + 38, hy + 1);
  // hint charges
  for (let i = 0; i < TUNING.hintCharges; i++) {
    const dx = BAR.hint.x + BAR.hint.width - 16 - (TUNING.hintCharges - 1 - i) * 15;
    if (i < state.hintsLeft) circle(ctx, dx, hy - 1, 4.8, COLORS.gold, '#7a4c18', 1.2);
    else circle(ctx, dx, hy - 1, 4.8, withAlpha(COLORS.cream, 0.06), withAlpha(COLORS.cream, 0.32), 1.3);
  }
  ctx.restore();

  // Pause button
  const pauseHover = playing && pointInRect(p.x, p.y, BAR.pause);
  drawButton(ctx, BAR.pause, 'Pause', { kind: 'soft', hovered: pauseHover, size: 16 });

  // Sound button
  const soundHover = playing && pointInRect(p.x, p.y, BAR.sound);
  drawButton(ctx, BAR.sound, state.soundOn ? 'Sound On' : 'Muted', {
    kind: 'soft',
    hovered: soundHover,
    size: 15,
  });
}
