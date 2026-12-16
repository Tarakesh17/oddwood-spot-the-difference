// effects.js — short-lived visual feedback: the burst when a difference is found, red X
// marks on misses, floating score/time notes, and the confetti when a scene is cleared.
// Everything is drawn in the same logical 1280x720 frame (panel bursts are drawn in the
// panel's own 606x548 coordinate space before the frame is translated back).

import { COLORS, FONTS } from './config.js';
import { easeOutCubic, clamp, withAlpha, TAU } from './art/toolkit.js';
import { panelPoint } from './layout.js';

const CONFETTI_COLORS = [COLORS.gold, COLORS.coral, COLORS.mint, COLORS.sky, COLORS.rose, COLORS.violet, COLORS.cream];

export function createEffects() {
  const bursts = [];
  const misses = [];
  const floaters = [];
  const confetti = [];

  function clear() {
    bursts.length = 0;
    misses.length = 0;
    floaters.length = 0;
    confetti.length = 0;
  }

  /** Sparkle burst on both panels at the found difference. */
  function spawnFound(diff, side, at, points) {
    const radius = clamp(diff.r * 0.8, 20, 36);
    for (const s of ['left', 'right']) {
      const sparks = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU + (i % 2) * 0.24;
        sparks.push({
          a,
          dist: 34 + ((i * 37) % 30) + radius * 0.4,
          size: 3.4 + ((i * 13) % 4),
          color: i % 3 === 0 ? COLORS.cream : i % 3 === 1 ? COLORS.gold : COLORS.mint,
        });
      }
      bursts.push({ side: s, x: diff.x, y: diff.y, at, radius, sparks });
    }
    const p = panelPoint(side, diff.x, diff.y);
    floaters.push({
      x: clamp(p.x, 70, 1210),
      y: clamp(p.y - 26, 130, 630),
      text: `+${points}`,
      color: COLORS.gold,
      at,
      life: 1.05,
      size: 26,
      rise: 38,
    });
  }

  function spawnMiss(side, sx, sy, at) {
    misses.push({ side, x: sx, y: sy, at });
    const p = panelPoint(side, sx, sy);
    floaters.push({
      x: clamp(p.x, 60, 1220),
      y: clamp(p.y - 18, 126, 636),
      text: '-3s',
      color: COLORS.coral,
      at,
      life: 0.85,
      size: 20,
      rise: 24,
    });
  }

  /** Floating note in logical screen coordinates (e.g. "-8s" beside the timer). */
  function spawnNote(x, y, text, color, at, life = 0.95, size = 20) {
    floaters.push({ x, y, text, color, at, life, size, rise: 22 });
  }

  function spawnConfetti(at, count = 90) {
    let seed = 1337 + Math.round(at * 100);
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      confetti.push({
        x: 640 + side * (100 + rnd() * 420),
        y: -20 - rnd() * 160,
        vx: (rnd() - 0.5) * 140,
        vy: 90 + rnd() * 150,
        rot: rnd() * TAU,
        vr: (rnd() - 0.5) * 9,
        w: 7 + rnd() * 7,
        h: 4 + rnd() * 5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        at,
        life: 2.6 + rnd() * 0.9,
      });
    }
  }

  function update(dt, clock) {
    for (let i = bursts.length - 1; i >= 0; i--) {
      if (clock - bursts[i].at > 0.95) bursts.splice(i, 1);
    }
    for (let i = misses.length - 1; i >= 0; i--) {
      if (clock - misses[i].at > 0.7) misses.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      if (clock - floaters[i].at > floaters[i].life) floaters.splice(i, 1);
    }
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      const age = clock - c.at;
      if (age > c.life || c.y > 780) {
        confetti.splice(i, 1);
        continue;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 190 * dt;
      c.vx *= 1 - 0.5 * dt;
      c.rot += c.vr * dt;
    }
  }

  /** Drawn inside a clipped panel context already translated to the panel's origin. */
  function drawPanel(ctx, side, clock) {
    for (const b of bursts) {
      if (b.side !== side) continue;
      const age = clock - b.at;
      if (age < 0) continue;
      const k = clamp(age / 0.62, 0, 1);
      const e = easeOutCubic(k);
      // Soft expanding halo
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.55;
      const halo = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.radius + 14 + e * 26);
      halo.addColorStop(0, withAlpha(COLORS.cream, 0.85));
      halo.addColorStop(0.5, withAlpha(COLORS.gold, 0.4));
      halo.addColorStop(1, withAlpha(COLORS.gold, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius + 14 + e * 26, 0, TAU);
      ctx.fill();
      ctx.restore();
      // Two rings racing outwards
      for (const [delay, width, startR] of [[0, 4.5, b.radius], [0.1, 2.6, b.radius + 6]]) {
        const kr = clamp((age - delay) / 0.62, 0, 1);
        if (kr <= 0 || kr >= 1) continue;
        const er = easeOutCubic(kr);
        ctx.save();
        ctx.globalAlpha = (1 - kr) * 0.95;
        ctx.strokeStyle = COLORS.gold;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.arc(b.x, b.y, startR + er * (38 + (delay ? 12 : 0)), 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
      // Flying sparkles
      for (const s of b.sparks) {
        const ks = clamp(age / (0.52 + (s.dist % 9) * 0.012), 0, 1);
        if (ks >= 1) continue;
        const es = easeOutCubic(ks);
        const sx = b.x + Math.cos(s.a) * s.dist * es;
        const sy = b.y + Math.sin(s.a) * s.dist * es + 16 * ks * ks;
        const alpha = 1 - ks;
        const size = s.size * (1 - ks * 0.5);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.translate(sx, sy);
        ctx.rotate(s.a + ks * 1.6);
        const w = size * 0.3;
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.lineTo(w, -w);
        ctx.lineTo(size, 0);
        ctx.lineTo(w, w);
        ctx.lineTo(0, size);
        ctx.lineTo(-w, w);
        ctx.lineTo(-size, 0);
        ctx.lineTo(-w, -w);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    for (const m of misses) {
      if (m.side !== side) continue;
      const age = clock - m.at;
      if (age < 0) continue;
      const k = clamp(age / 0.6, 0, 1);
      const e = easeOutCubic(k);
      const r = 11 + e * 4;
      ctx.save();
      ctx.globalAlpha = (1 - k) * 0.95;
      // ring
      ctx.strokeStyle = COLORS.coral;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 14 + e * 20, 0, TAU);
      ctx.stroke();
      // X with a dark outline for readability on bright scenes
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(20, 10, 30, 0.55)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(m.x - r, m.y - r);
      ctx.lineTo(m.x + r, m.y + r);
      ctx.moveTo(m.x + r, m.y - r);
      ctx.lineTo(m.x - r, m.y + r);
      ctx.stroke();
      ctx.strokeStyle = COLORS.coral;
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(m.x - r, m.y - r);
      ctx.lineTo(m.x + r, m.y + r);
      ctx.moveTo(m.x + r, m.y - r);
      ctx.lineTo(m.x - r, m.y + r);
      ctx.stroke();
      ctx.restore();
    }
  }

  /** Drawn in logical frame coordinates, above panels and HUD. */
  function drawScreen(ctx, clock, keepClear = null) {
    for (const f of floaters) {
      const age = clock - f.at;
      if (age < 0 || age > f.life) continue;
      const k = age / f.life;
      const alpha = k < 0.12 ? k / 0.12 : k > 0.7 ? (1 - k) / 0.3 : 1;
      const pop = k < 0.2 ? 0.75 + 0.25 * easeOutCubic(k / 0.2) : 1;
      const y = f.y - f.rise * easeOutCubic(Math.min(1, k * 1.15));
      ctx.save();
      ctx.globalAlpha = clamp(alpha, 0, 1);
      ctx.translate(f.x, y);
      ctx.scale(pop, pop);
      ctx.font = `800 ${f.size}px ${FONTS.ui}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(12, 9, 32, 0.75)';
      ctx.lineWidth = 5;
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }

    for (const c of confetti) {
      const age = clock - c.at;
      if (age < 0) continue;
      // Confetti drifts behind modal cards so overlay text stays crisp.
      if (
        keepClear &&
        c.x >= keepClear.x - 6 &&
        c.x <= keepClear.x + keepClear.width + 6 &&
        c.y >= keepClear.y - 6 &&
        c.y <= keepClear.y + keepClear.height + 6
      ) {
        continue;
      }
      const fade = age > c.life - 0.5 ? clamp((c.life - age) / 0.5, 0, 1) : 1;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h * (0.55 + 0.45 * Math.abs(Math.sin(c.rot * 1.3))));
      ctx.restore();
    }
  }

  return {
    clear,
    spawnFound,
    spawnMiss,
    spawnNote,
    spawnConfetti,
    update,
    drawPanel,
    drawScreen,
  };
}
