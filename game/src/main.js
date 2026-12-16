// main.js — entry point: wires the canvas, state machine, renderer, input and audio
// together, keeps the canvas sized to a crisp 16:9 1280x720 logical frame, and runs the
// animation loop. With ?shot=... it stages a deterministic frame instead.

import { VIEW } from './layout.js';
import { createAudio, silentAudio } from './audio.js';
import { createEffects } from './effects.js';
import { createState } from './state.js';
import { createRenderer } from './render.js';
import { createPreviews } from './screens.js';
import { attachInput } from './input.js';
import { applyShot, parseShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d', { alpha: false });

const shot = parseShot();
const audio = shot ? silentAudio() : createAudio();
const effects = createEffects();

function announce(message) {
  if (!statusEl) return;
  // Clear first so repeated messages are re-announced by screen readers.
  statusEl.textContent = '';
  globalThis.setTimeout(() => {
    statusEl.textContent = message;
  }, 30);
}

const api = createState(audio, effects, announce);
const renderer = createRenderer(effects);
const previews = createPreviews();

// ---- canvas sizing: fill the window while keeping the 16:9 logical frame -----------------

function resize() {
  const vw = Math.max(320, globalThis.innerWidth || VIEW.width);
  const vh = Math.max(180, globalThis.innerHeight || VIEW.height);
  const scale = Math.min(vw / VIEW.width, vh / VIEW.height);
  const cssW = Math.max(320, Math.round(VIEW.width * scale));
  const cssH = Math.max(180, Math.round(VIEW.height * scale));
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
  const bufferW = Math.round(cssW * dpr);
  const bufferH = Math.round(cssH * dpr);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  if (canvas.width !== bufferW || canvas.height !== bufferH) {
    canvas.width = bufferW;
    canvas.height = bufferH;
  }
}

function paint() {
  const scaleX = canvas.width / VIEW.width;
  const scaleY = canvas.height / VIEW.height;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  renderer.draw(ctx, api.state, previews);
}

// ---- boot ---------------------------------------------------------------------------

if (shot) {
  // Screenshot mode: stage once, then hold the frame steady (no timer drift).
  document.documentElement.dataset.shot = shot.shot;
  resize();
  applyShot(api, shot);
  paint();
  globalThis.addEventListener('resize', () => {
    resize();
    paint();
  });
  // Expose a tiny read-only snapshot for automated verification harnesses.
  globalThis.__oddwood = {
    state: api.state,
    api,
    paint,
  };
} else {
  attachInput(canvas, api);
  resize();
  globalThis.addEventListener('resize', resize);

  // Frame loop: requestAnimationFrame drives the smooth path, and a light interval
  // watchdog keeps the countdown moving if rAF is throttled (hidden tab, software
  // rendering, or a headless browser). Both funnel through tick() so they never double-step.
  let last = performance.now();
  const tick = (now) => {
    const elapsed = now - last;
    if (elapsed < 8) return;
    // Clamp dt so a background tab or slow frame never leaps the countdown.
    const dt = Math.min(0.05, elapsed / 1000);
    last = now;
    api.update(dt);
    paint();
  };
  const frame = (now) => {
    tick(now);
    globalThis.requestAnimationFrame(frame);
  };
  globalThis.requestAnimationFrame(frame);
  globalThis.setInterval(() => tick(performance.now()), 16);

  // Small automation hooks: real actions can be driven from tests without pixel math.
  globalThis.__oddwood = { state: api.state, api, paint };
}
