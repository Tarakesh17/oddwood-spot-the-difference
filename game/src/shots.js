// shots.js — deterministic staging for promotional screenshots via URL query.
// Examples: ?shot=title, ?shot=play&scene=2&found=4,1,0,6,8&time=64&combo=4&hint=1,
// ?shot=finale. Staging runs through the real state machine (inspect / useHint / nextScene)
// and then parks the clock so the live renderer shows a stable, repeatable frame.

import { SCENES } from './art/scenes.js';
import { TUNING } from './config.js';

const SHOT_NAMES = ['title', 'play', 'cleared', 'timeup', 'pause', 'finale'];

function toNumber(raw, fallback) {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function toInt(raw, fallback) {
  const n = toNumber(raw, fallback);
  return n === null ? null : Math.round(n);
}

/** Read ?shot=... parameters. Returns null when the page was opened normally. */
export function parseShot(search = typeof location !== 'undefined' ? location.search : '') {
  const q = new URLSearchParams(search);
  const shot = q.get('shot');
  if (!shot || !SHOT_NAMES.includes(shot)) return null;

  const sceneRaw = toInt(q.get('scene'), 0);
  const scene = Math.max(0, Math.min(SCENES.length - 1, sceneRaw));
  const foundRaw = q.get('found');
  const found = foundRaw
    ? foundRaw
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n >= 0 && n < SCENES[scene].diffs.length)
    : null;
  const hoverRaw = q.get('hover');
  let hover = null;
  if (hoverRaw) {
    const parts = hoverRaw.split(',').map(Number);
    if (parts.length === 2 && parts.every(Number.isFinite)) hover = parts;
  }
  const reticleRaw = q.get('reticle');
  const reticle = reticleRaw === 'left' || reticleRaw === 'right' ? reticleRaw : null;

  return {
    shot,
    scene,
    found,
    count: toInt(q.get('count'), null),
    time: toNumber(q.get('time'), null),
    prior: toNumber(q.get('prior'), 0),
    hints: toInt(q.get('hints'), null),
    hint: q.get('hint') === '1',
    combo: toInt(q.get('combo'), null),
    comboRatio: toNumber(q.get('comboRatio'), 0.7),
    fresh: toNumber(q.get('fresh'), 0.24),
    clock: toNumber(q.get('clock'), 2.4),
    card: Math.max(0, Math.min(SCENES.length - 1, toInt(q.get('card'), 0))),
    best: toInt(q.get('best'), null),
    hover,
    reticle,
    rx: toNumber(q.get('rx'), 303),
    ry: toNumber(q.get('ry'), 274),
  };
}

function parkPointer(st, xy) {
  st.pointer.x = xy[0];
  st.pointer.y = xy[1];
  st.pointer.inside = true;
  st.pointer.down = false;
}

/** Choose which differences are already found, in the order they were spotted. */
function resolveFoundOrder(params, total) {
  if (params.found && params.found.length) {
    return params.found.filter((v, i, arr) => arr.indexOf(v) === i).slice(0, total);
  }
  const count = params.count !== null ? Math.max(0, Math.min(total, params.count)) : Math.floor(total / 2);
  const order = [];
  for (let i = 0; i < count; i++) order.push(i);
  return order;
}

/**
 * Call the real inspect() for each difference, back-dating the clock so older finds
 * have settled markers and the most recent one is still popping.
 */
function stageFinds(api, order, ambient, fresh) {
  const st = api.state;
  const n = order.length;
  for (let i = 0; i < n; i++) {
    const diff = st.diffs[order[i]];
    const isLast = i === n - 1;
    st.clock = isLast ? ambient - fresh : ambient - 1.35 - (n - 1 - i) * 1.05;
    const side = i % 2 === 0 ? 'right' : 'left';
    api.inspect(side, diff.x, diff.y);
  }
  st.clock = ambient;
}

function stageSceneShot(api, params) {
  const st = api.state;
  const ambient = params.clock;
  st.clock = ambient;
  api.state.score = 0;
  api.state.sceneResults = [];
  api.state.runStats = { misses: 0, hints: 0, finds: 0 };
  // Start a clean scene without touching saved preferences; prior score gives run context.
  st.score = Math.max(0, params.prior);
  st.maxCombo = 0;
  api.startScene(params.scene, { freshRun: false });

  const total = st.totalDiffs;
  const order = resolveFoundOrder(params, total);

  if (params.shot === 'play') {
    const safeOrder = order.slice(0, Math.max(0, total - 1));
    stageFinds(api, safeOrder, ambient, params.fresh);
    st.clock = ambient;
    if (params.hint) {
      api.useHint();
      if (st.hint) {
        st.hint.at = ambient - 0.65;
        st.hint.until = ambient + 2.95;
      }
      // useHint already spent 8s and one charge; the requested time/hints override for framing.
      if (params.hints !== null) st.hintsLeft = params.hints;
      if (params.time !== null) st.timeLeft = params.time;
    } else {
      if (params.hints !== null) st.hintsLeft = params.hints;
      st.timeLeft = params.time !== null ? params.time : Math.max(6, st.scene.timeLimit - 26);
    }
    if (params.combo !== null) {
      st.combo = Math.max(2, Math.min(TUNING.comboMax, params.combo));
      st.comboTimer = TUNING.comboWindow * Math.max(0.08, Math.min(1, params.comboRatio));
    }
    st.showReticle = false;
    if (params.reticle) {
      st.showReticle = true;
      st.reticle = { side: params.reticle, sx: params.rx, sy: params.ry };
    }
    if (params.hover) parkPointer(st, params.hover);
    return;
  }

  if (params.shot === 'cleared') {
    st.clock = ambient;
    st.hintsLeft = params.hints !== null ? params.hints : 2;
    st.timeLeft = params.time !== null ? params.time : Math.max(4, st.scene.timeLimit - 46);
    const all = [];
    for (let i = 0; i < total; i++) all.push(i);
    // Final inspect clears the scene and fires the real confetti + bonus bookkeeping.
    for (const idx of all) {
      const d = st.diffs[idx];
      api.inspect('right', d.x, d.y);
    }
    // Let the confetti fall while the score floaters finish and fade.
    const steps = 70;
    for (let i = 0; i < steps; i++) api.update(1 / 60);
    if (params.hover) parkPointer(st, params.hover);
    return;
  }

  if (params.shot === 'timeup') {
    const safeOrder = order.slice(0, Math.max(0, total - 1));
    stageFinds(api, safeOrder, ambient, 0.22);
    st.clock = ambient;
    if (params.hints !== null) st.hintsLeft = params.hints;
    st.timeLeft = 0.05;
    api.update(0.08);
    for (let i = 0; i < 12; i++) api.update(1 / 60);
    if (params.hover) parkPointer(st, params.hover);
    return;
  }

  if (params.shot === 'pause') {
    const safeOrder = order.slice(0, Math.max(0, total - 1));
    stageFinds(api, safeOrder, ambient, 0.24);
    st.clock = ambient;
    if (params.hints !== null) st.hintsLeft = params.hints;
    st.timeLeft = params.time !== null ? params.time : Math.max(6, st.scene.timeLimit - 30);
    if (params.hint) {
      api.useHint();
      if (st.hint) {
        st.hint.at = ambient - 0.65;
        st.hint.until = ambient + 2.95;
      }
      st.timeLeft = params.time !== null ? params.time : Math.max(6, st.scene.timeLimit - 30);
    }
    api.pause();
    if (params.hover) parkPointer(st, params.hover);
  }
}

function stageFinale(api, params) {
  const st = api.state;
  const ambient = params.clock;
  st.clock = ambient;
  st.score = Math.max(0, params.prior);
  st.newBest = false;
  api.startScene(0, { freshRun: true });
  const times = [34, 29, 24, 20, 16];
  const hintsLeft = [3, 2, 2, 1, 1];
  for (let s = 0; s < SCENES.length; s++) {
    st.clock = ambient;
    st.timeLeft = times[s];
    st.hintsLeft = hintsLeft[s];
    st.combo = 0;
    st.comboTimer = 0;
    const diffs = SCENES[s].diffs;
    for (let i = 0; i < diffs.length; i++) {
      api.inspect(i % 2 === 0 ? 'right' : 'left', diffs[i].x, diffs[i].y);
    }
    if (s < SCENES.length - 1) {
      api.nextScene();
      st.clock = ambient;
    }
  }
  // Let the finale floaters fade while the confetti drifts down into frame.
  for (let i = 0; i < 75; i++) api.update(1 / 60);
  if (params.hover) parkPointer(st, params.hover);
}

/** Stage the requested shot on a fresh state machine. */
export function applyShot(api, params) {
  const st = api.state;
  st.pointer.inside = false;
  st.pointer.down = false;
  if (params.shot === 'title') {
    st.clock = params.clock;
    st.titleCard = params.card;
    if (params.best !== null) st.best = { score: Math.max(0, params.best) };
    if (params.hover) parkPointer(st, params.hover);
    return;
  }
  if (params.shot === 'finale') {
    stageFinale(api, params);
    return;
  }
  stageSceneShot(api, params);
}
