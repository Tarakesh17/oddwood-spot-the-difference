// state.js — Odderwood's game rules and flow, independent of drawing and DOM events.
// One `createState` instance holds the run: title → playing → cleared/timeup → finale.
// It owns scoring, combos, hints, the countdown, and maps abstract clicks/keys to actions.

import { BAR, HUD, PANELS, TITLE, locateInPanels, overlayButtons, pointInRect, sceneCardRect } from './layout.js';
import { COLORS, RANKS, TUNING, comboMultiplier } from './config.js';
import { clamp } from './art/toolkit.js';
import { SCENES } from './art/scenes.js';

const TITLE_CARD_COUNT = 5;

export function createState(audio, effects, announce = () => {}) {
  const state = {
    phase: 'title',
    clock: 0,
    sceneIndex: 0,
    scene: null,
    diffs: [],
    found: [],
    foundAt: [],
    foundSide: [],
    foundCount: 0,
    totalDiffs: 0,
    timeLeft: 0,
    score: 0,
    scoreAtSceneStart: 0,
    sceneBase: 0,
    combo: 0,
    comboTimer: 0,
    maxCombo: 0,
    hintsLeft: TUNING.hintCharges,
    hint: null,
    hintCursor: -1,
    reticle: { side: 'left', sx: 303, sy: 274 },
    showReticle: false,
    pointer: { x: -1, y: -1, inside: false, down: false },
    keys: new Set(),
    clearedInfo: null,
    finaleInfo: null,
    best: { score: 0 },
    newBest: false,
    soundOn: true,
    lastTickSecond: null,
    titleCard: 0,
    sceneStats: { misses: 0, hints: 0 },
    runStats: { misses: 0, hints: 0, finds: 0 },
    sceneResults: [],
    retryCount: 0,
    totalElapsed: 0,
  };

  // ---- persistent preferences (guarded: private mode or a blocked store just falls back) ----
  function loadPrefs() {
    let store = null;
    try {
      store = globalThis.localStorage || null;
    } catch {
      store = null;
    }
    if (!store) return;
    try {
      const rawBest = store.getItem(TUNING.storageKeys.best);
      if (rawBest) {
        const parsed = JSON.parse(rawBest);
        if (parsed && Number.isFinite(parsed.score) && parsed.score > 0) {
          state.best = { score: Math.floor(parsed.score) };
        }
      }
    } catch {
      // ignore malformed saved data
    }
    try {
      const rawSound = store.getItem(TUNING.storageKeys.sound);
      if (rawSound === '0') state.soundOn = false;
    } catch {
      // ignore
    }
    audio.setEnabled(state.soundOn);
  }

  function saveBest(score) {
    try {
      const store = globalThis.localStorage;
      if (store) store.setItem(TUNING.storageKeys.best, JSON.stringify({ score: Math.floor(score) }));
    } catch {
      // saving is a nicety, never a requirement
    }
  }

  function saveSound() {
    try {
      const store = globalThis.localStorage;
      if (store) store.setItem(TUNING.storageKeys.sound, state.soundOn ? '1' : '0');
    } catch {
      // ignore
    }
  }

  loadPrefs();
  state.sceneIndex = 0;
  state.scene = null;

  // ---- flow ---------------------------------------------------------------------------

  function goTitle() {
    audio.stopMusic();
    audio.click();
    state.phase = 'title';
    state.hint = null;
    state.clearedInfo = null;
    state.finaleInfo = null;
    state.combo = 0;
    state.comboTimer = 0;
    state.keys.clear();
    state.titleCard = clamp(state.sceneIndex, 0, TITLE_CARD_COUNT - 1);
    effects.clear();
    announce('Oddwood title screen. Choose a scene with the arrow keys or number keys, then press Enter.');
  }

  function startScene(index, { freshRun = false } = {}) {
    const scene = SCENES[index];
    state.sceneIndex = index;
    state.scene = scene;
    state.diffs = scene.diffs;
    state.totalDiffs = scene.diffs.length;
    state.found = new Array(state.totalDiffs).fill(false);
    state.foundAt = new Array(state.totalDiffs).fill(0);
    state.foundSide = new Array(state.totalDiffs).fill('right');
    state.foundCount = 0;
    state.timeLeft = scene.timeLimit;
    state.combo = 0;
    state.comboTimer = 0;
    state.hintsLeft = TUNING.hintCharges;
    state.hint = null;
    state.hintCursor = -1;
    state.reticle = { side: 'left', sx: 303, sy: 274 };
    state.showReticle = false;
    state.clearedInfo = null;
    state.finaleInfo = null;
    state.sceneBase = 0;
    state.lastTickSecond = null;
    state.sceneStats = { misses: 0, hints: 0 };
    state.pointer.down = false;
    effects.clear();
    if (freshRun) {
      state.score = 0;
      state.maxCombo = 0;
      state.runStats = { misses: 0, hints: 0, finds: 0 };
      state.sceneResults = [];
      state.retryCount = 0;
      state.totalElapsed = 0;
      state.newBest = false;
    }
    state.scoreAtSceneStart = state.score;
    state.phase = 'playing';
    audio.startMusic(index);
    announce(`Scene ${index + 1} of ${SCENES.length}: ${scene.title}. Find ${state.totalDiffs} differences in ${scene.timeLimit} seconds.`);
  }

  function beginRun(sceneIndex = 0) {
    audio.unlock();
    audio.click();
    startScene(sceneIndex, { freshRun: true });
  }

  function retryScene() {
    audio.click();
    state.score = state.scoreAtSceneStart;
    state.retryCount++;
    startScene(state.sceneIndex, { freshRun: false });
  }

  function nextScene() {
    audio.click();
    if (state.sceneIndex + 1 >= SCENES.length) {
      goTitle();
      return;
    }
    startScene(state.sceneIndex + 1, { freshRun: false });
  }

  function rankFor(score) {
    for (const r of RANKS) {
      if (score >= r.min) return r;
    }
    return RANKS[RANKS.length - 1];
  }

  function finishClear() {
    // Drop leftover score floaters so the celebration card starts clean.
    effects.clear();
    const timeBonus = Math.floor(state.timeLeft) * TUNING.clearTimeBonusPerSecond;
    const hintBonus = state.hintsLeft * TUNING.clearHintBonus;
    const sceneTotal = state.sceneBase + timeBonus + hintBonus;
    state.score += timeBonus + hintBonus;
    state.clearedInfo = {
      sceneBase: state.sceneBase,
      timeBonus,
      hintBonus,
      sceneTotal,
      timeLeft: state.timeLeft,
      hintsLeft: state.hintsLeft,
      misses: state.sceneStats.misses,
      hintsUsed: state.sceneStats.hints,
    };
    state.sceneResults.push({
      index: state.sceneIndex,
      title: state.scene.title,
      base: state.sceneBase,
      timeBonus,
      hintBonus,
      total: sceneTotal,
      misses: state.sceneStats.misses,
      hints: state.sceneStats.hints,
    });
    state.hint = null;
    state.combo = 0;
    state.comboTimer = 0;

    const isLast = state.sceneIndex === SCENES.length - 1;
    if (isLast) {
      state.phase = 'finale';
      const prevBest = state.best.score;
      if (state.score > prevBest) {
        state.best = { score: state.score };
        state.newBest = true;
        saveBest(state.score);
      }
      const rank = rankFor(state.score);
      const totalBase = state.sceneResults.reduce((s, r) => s + r.base, 0);
      const totalTime = state.sceneResults.reduce((s, r) => s + r.timeBonus, 0);
      const totalHint = state.sceneResults.reduce((s, r) => s + r.hintBonus, 0);
      state.finaleInfo = { rank, totalBase, totalTime, totalHint, prevBest };
      audio.fanfare();
      effects.spawnConfetti(state.clock, 140);
      announce(`All scenes cleared! Final score ${state.score}. Rank: ${rank.title}.`);
    } else {
      state.phase = 'cleared';
      audio.clear();
      effects.spawnConfetti(state.clock, 70);
      announce(`Scene cleared! Score ${state.score}. Press Enter for the next scene.`);
    }
  }

  function timeUp() {
    state.hint = null;
    state.combo = 0;
    state.comboTimer = 0;
    effects.clear();
    state.phase = 'timeup';
    audio.stopMusic();
    audio.timeUp();
    announce(`Time's up! You found ${state.foundCount} of ${state.totalDiffs}. Press Enter to retry.`);
  }

  // ---- inspecting ---------------------------------------------------------------------

  function registerFind(index, side) {
    const d = state.diffs[index];
    state.found[index] = true;
    state.foundAt[index] = state.clock;
    state.foundSide[index] = side;
    state.foundCount++;
    state.combo = state.comboTimer > 0 ? Math.min(state.combo + 1, TUNING.comboMax) : 1;
    state.comboTimer = TUNING.comboWindow;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    const points = Math.round(TUNING.findPoints * comboMultiplier(state.combo));
    state.score += points;
    state.sceneBase += points;
    state.runStats.finds++;
    if (state.hint && state.hint.index === index) state.hint = null;
    effects.spawnFound(d, side, state.clock, points);
    audio.found(state.combo);
    const remaining = state.totalDiffs - state.foundCount;
    if (remaining > 0) {
      const streak = state.combo > 1 ? ` Combo x${state.combo}!` : '';
      announce(`Found! ${remaining} ${remaining === 1 ? 'difference' : 'differences'} left.${streak}`);
    }
    if (state.foundCount >= state.totalDiffs) finishClear();
    return { type: 'found', index, points, combo: state.combo, remaining };
  }

  function registerMiss(side, sx, sy) {
    state.combo = 0;
    state.comboTimer = 0;
    state.timeLeft = Math.max(0, state.timeLeft - TUNING.wrongTimePenalty);
    state.sceneStats.misses++;
    state.runStats.misses++;
    effects.spawnMiss(side, sx, sy, state.clock);
    audio.wrong();
    announce(`Not quite. ${TUNING.wrongTimePenalty} seconds lost.`);
    if (state.timeLeft <= 0) timeUp();
    return { type: 'miss', penalty: TUNING.wrongTimePenalty };
  }

  function inspect(side, sx, sy) {
    if (state.phase !== 'playing') return { type: 'ignored' };
    state.reticle.side = side;
    state.reticle.sx = sx;
    state.reticle.sy = sy;
    let hit = -1;
    let hitDist = Infinity;
    let onFound = false;
    for (let i = 0; i < state.totalDiffs; i++) {
      const d = state.diffs[i];
      const dist = Math.hypot(sx - d.x, sy - d.y);
      if (dist > d.r + TUNING.hitGrace) continue;
      if (state.found[i]) onFound = true;
      else if (dist < hitDist) {
        hit = i;
        hitDist = dist;
      }
    }
    if (hit >= 0) return registerFind(hit, side);
    if (onFound) {
      audio.click();
      return { type: 'ignored' };
    }
    return registerMiss(side, sx, sy);
  }

  // ---- hints --------------------------------------------------------------------------

  function useHint() {
    if (state.phase !== 'playing') return false;
    audio.unlock();
    if (state.hintsLeft <= 0) {
      audio.click();
      announce('No hints left for this scene.');
      return false;
    }
    if (state.timeLeft <= TUNING.hintTimeCost) {
      audio.click();
      announce('Not enough time left to spend on a hint.');
      return false;
    }
    let target = -1;
    for (let step = 1; step <= state.totalDiffs; step++) {
      const i = (state.hintCursor + step + state.totalDiffs) % state.totalDiffs;
      if (!state.found[i]) {
        target = i;
        break;
      }
    }
    if (target < 0) return false;
    state.hintCursor = target;
    state.hintsLeft--;
    state.sceneStats.hints++;
    state.runStats.hints++;
    state.timeLeft = Math.max(0, state.timeLeft - TUNING.hintTimeCost);
    state.hint = { index: target, at: state.clock, until: state.clock + TUNING.hintDuration };
    effects.spawnNote(
      HUD.timer.x + HUD.timer.width / 2,
      HUD.timer.y + HUD.timer.height + 18,
      `-${TUNING.hintTimeCost}s`,
      COLORS.coral,
      state.clock,
    );
    audio.hint();
    announce(`Hint circling one difference. ${TUNING.hintTimeCost} seconds spent. ${state.hintsLeft} hints left.`);
    return true;
  }

  // ---- pause, sound, buttons ----------------------------------------------------------

  function pause() {
    if (state.phase !== 'playing') return;
    state.phase = 'paused';
    state.keys.clear();
    state.pointer.down = false;
    audio.stopMusic();
    audio.click();
    announce('Paused. Press Escape to resume.');
  }

  function resume() {
    if (state.phase !== 'paused') return;
    state.phase = 'playing';
    audio.startMusic(state.sceneIndex);
    audio.click();
    announce('Resumed.');
  }

  function togglePause() {
    if (state.phase === 'playing') pause();
    else if (state.phase === 'paused') resume();
  }

  function toggleSound() {
    audio.unlock();
    state.soundOn = !state.soundOn;
    audio.setEnabled(state.soundOn);
    saveSound();
    audio.click();
    announce(state.soundOn ? 'Sound on.' : 'Sound off.');
    return state.soundOn;
  }

  function pressButton(id) {
    if (id === 'sound') return void toggleSound();
    if (id === 'hint') return void useHint();
    if (id === 'pause') return void togglePause();
    if (id === 'begin') return void beginRun(state.titleCard);
    if (id.startsWith('card-')) return void beginRun(Number(id.slice(5)));
    if (id === 'next') {
      if (state.phase === 'cleared') nextScene();
      return;
    }
    if (id === 'retry' || id === 'restart') {
      if (state.phase === 'timeup' || state.phase === 'paused') retryScene();
      return;
    }
    if (id === 'resume') {
      if (state.phase === 'paused') resume();
      return;
    }
    if (id === 'again') {
      if (state.phase === 'finale') beginRun(0);
      return;
    }
    if (id === 'quit') {
      if (state.phase === 'timeup' || state.phase === 'paused' || state.phase === 'finale') goTitle();
    }
  }

  /** Logical-frame click. Returns whatever the triggered action returned, for tests. */
  function clickAt(x, y) {
    audio.unlock();
    if (state.phase === 'title') {
      if (pointInRect(x, y, TITLE.begin)) {
        pressButton('begin');
        return { type: 'begin' };
      }
      for (let i = 0; i < TITLE_CARD_COUNT; i++) {
        if (pointInRect(x, y, sceneCardRect(i))) {
          state.titleCard = i;
          beginRun(i);
          return { type: 'scene', index: i };
        }
      }
      return { type: 'none' };
    }
    if (state.phase === 'playing') {
      if (pointInRect(x, y, BAR.hint)) {
        useHint();
        return { type: 'hint' };
      }
      if (pointInRect(x, y, BAR.pause)) {
        togglePause();
        return { type: 'pause' };
      }
      if (pointInRect(x, y, BAR.sound)) {
        toggleSound();
        return { type: 'sound' };
      }
      const hit = locateInPanels(x, y);
      if (hit) {
        state.showReticle = false;
        return inspect(hit.side, hit.sx, hit.sy);
      }
      return { type: 'none' };
    }
    for (const btn of overlayButtons(state.phase)) {
      if (pointInRect(x, y, btn.rect)) {
        pressButton(btn.id);
        return { type: 'button', id: btn.id };
      }
    }
    return { type: 'none' };
  }

  // ---- keyboard -----------------------------------------------------------------------

  function keyDown(rawKey, { repeat = false } = {}) {
    const key = String(rawKey || '').toLowerCase();
    audio.unlock();
    const isMove = key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === 'arrowdown' || key === 'a' || key === 'd' || key === 'w' || key === 's';
    const isAction = key === ' ' || key === 'enter' || key === 'spacebar';

    if (key === 'm') {
      if (!repeat) toggleSound();
      return true;
    }

    if (state.phase === 'title') {
      if (!repeat) {
        if (key >= '1' && key <= '5') {
          state.titleCard = Number(key) - 1;
          audio.click();
          announce(`Selected scene ${state.titleCard + 1}: ${SCENES[state.titleCard].title}. Press Enter to play.`);
          return true;
        }
        if (key === 'arrowleft' || key === 'a') {
          state.titleCard = (state.titleCard + TITLE_CARD_COUNT - 1) % TITLE_CARD_COUNT;
          audio.click();
          announce(`Selected scene ${state.titleCard + 1}: ${SCENES[state.titleCard].title}.`);
          return true;
        }
        if (key === 'arrowright' || key === 'd') {
          state.titleCard = (state.titleCard + 1) % TITLE_CARD_COUNT;
          audio.click();
          announce(`Selected scene ${state.titleCard + 1}: ${SCENES[state.titleCard].title}.`);
          return true;
        }
        if (isAction) {
          beginRun(state.titleCard);
          return true;
        }
      }
      return false;
    }

    if (state.phase === 'playing') {
      if (isMove) {
        state.keys.add(key);
        state.showReticle = true;
        return true;
      }
      if (key === 'shift') {
        state.keys.add('shift');
        return false;
      }
      if (repeat) return isAction || key === 'tab' || key === 'h' || key === 'escape' || key === 'p';
      if (key === 'tab') {
        state.reticle.side = state.reticle.side === 'left' ? 'right' : 'left';
        state.showReticle = true;
        audio.click();
        announce(`Inspecting the ${state.reticle.side} picture.`);
        return true;
      }
      if (isAction) {
        state.showReticle = true;
        inspect(state.reticle.side, state.reticle.sx, state.reticle.sy);
        return true;
      }
      if (key === 'h') {
        useHint();
        return true;
      }
      if (key === 'escape' || key === 'p') {
        togglePause();
        return true;
      }
      return false;
    }

    if (repeat) return false;

    if (state.phase === 'paused') {
      if (key === 'escape' || key === 'p' || isAction) {
        resume();
        return true;
      }
      return false;
    }
    if (state.phase === 'cleared') {
      if (isAction) {
        nextScene();
        return true;
      }
      return false;
    }
    if (state.phase === 'timeup') {
      if (isAction) {
        retryScene();
        return true;
      }
      return false;
    }
    if (state.phase === 'finale') {
      if (isAction) {
        beginRun(0);
        return true;
      }
      return false;
    }
    return false;
  }

  function keyUp(rawKey) {
    const key = String(rawKey || '').toLowerCase();
    state.keys.delete(key);
    if (key === 'shift') state.keys.delete('shift');
  }

  function blur() {
    state.keys.clear();
    state.pointer.down = false;
  }

  // ---- per-frame update ---------------------------------------------------------------

  function update(dt) {
    state.clock += dt;
    if (state.phase === 'playing') {
      const k = state.keys;
      let dx = 0;
      let dy = 0;
      if (k.has('arrowleft') || k.has('a')) dx -= 1;
      if (k.has('arrowright') || k.has('d')) dx += 1;
      if (k.has('arrowup') || k.has('w')) dy -= 1;
      if (k.has('arrowdown') || k.has('s')) dy += 1;
      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        const speed = k.has('shift') ? TUNING.reticleFineSpeed : TUNING.reticleSpeed;
        state.reticle.sx = clamp(state.reticle.sx + (dx / len) * speed * dt, 0, PANELS.left.width);
        state.reticle.sy = clamp(state.reticle.sy + (dy / len) * speed * dt, 0, PANELS.left.height);
        state.showReticle = true;
      }

      state.timeLeft = Math.max(0, state.timeLeft - dt);
      state.totalElapsed += dt;

      if (state.comboTimer > 0) {
        state.comboTimer = Math.max(0, state.comboTimer - dt);
        if (state.comboTimer === 0) state.combo = 0;
      }
      if (state.hint && state.clock >= state.hint.until) state.hint = null;

      if (state.timeLeft <= TUNING.criticalTime && state.timeLeft > 0) {
        const sec = Math.ceil(state.timeLeft);
        if (state.lastTickSecond !== sec) {
          state.lastTickSecond = sec;
          audio.tick(sec);
        }
      }
      if (state.timeLeft <= 0) timeUp();
    }
    effects.update(dt, state.clock);
  }

  return {
    state,
    goTitle,
    beginRun,
    startScene,
    retryScene,
    nextScene,
    inspect,
    useHint,
    pause,
    resume,
    togglePause,
    toggleSound,
    pressButton,
    clickAt,
    keyDown,
    keyUp,
    blur,
    update,
  };
}
