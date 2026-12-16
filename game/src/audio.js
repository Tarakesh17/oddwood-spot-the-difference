// audio.js — live-synthesized sound effects and generative ambient music for Oddwood.
// Everything is built with the Web Audio API at runtime: no audio files, no network,
// no workers. Every public method is failure-tolerant so the game never throws when
// audio is missing, blocked, suspended or closed. Nothing is created until the first
// unlock() or sound call.

export function createAudio() {
  // ---- levels, timing and scene moods (rootMidi is the pad register; plucks sit an octave higher) ----
  const SFX_LEVEL = 0.5;
  const MUSIC_LEVEL = 0.16;
  const LOOKAHEAD = 0.6;
  const SCHEDULER_MS = 250;

  const SCENES = [
    { rootMidi: 57, bpm: 76, wave: 'triangle', cutoff: 1400, width: 0.28, // 0 — warm dusk pentatonic major
      scale: [0, 2, 4, 7, 9], progression: [0, 3, 1, 2], sparkle: 0.1, skip: 0, release: 1.1 },
    { rootMidi: 60, bpm: 88, wave: 'triangle', cutoff: 2200, width: 0.32, // 1 — bright lydian-ish major
      scale: [0, 2, 4, 6, 7, 9, 11], progression: [0, 1, 4, 5], sparkle: 0.14, skip: 0, release: 0.85 },
    { rootMidi: 53, bpm: 58, wave: 'sine', cutoff: 1750, width: 0.75, // 2 — airy wide major, slower tempo
      scale: [0, 2, 4, 5, 7, 9, 11], progression: [0, 4, 5, 3], sparkle: 0.16, skip: 0.1, release: 1.35 },
    { rootMidi: 62, bpm: 96, wave: 'triangle', cutoff: 2000, width: 0.35, // 3 — playful mixolydian (flat 7)
      scale: [0, 2, 4, 5, 7, 9, 10], progression: [0, 1, 3, 6], sparkle: 0.1, skip: 0, release: 0.8 },
    { rootMidi: 50, bpm: 54, wave: 'sine', cutoff: 950, width: 0.3, // 4 — deep minor pentatonic, longer notes
      scale: [0, 3, 5, 7, 10], progression: [0, 2, 3, 1], sparkle: 0.07, skip: 0.32, release: 2.1 },
  ];

  // ---- state (all private to this audio instance) ----
  let ctx = null;
  let master = null;
  let sfxBus = null;
  let musicBus = null;
  let enabled = true;
  let musicTimer = null;
  let musicCleanup = null;
  let musicSession = null;

  // ---- small helpers ----
  const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const guard = (fn) => (...args) => {
    try { return fn(...args); } catch { return undefined; }
  };

  // ---- audio context and master chain: sfx bus + music bus -> master gain -> destination ----
  function ensureCtx() {
    try {
      if (ctx && ctx.state === 'closed') {
        stopMusicInternal();
        ctx = null; master = null; sfxBus = null; musicBus = null;
      }
      if (!ctx) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (typeof AC !== 'function') return null;
        const created = new AC();
        const now = created.currentTime;
        const m = created.createGain();
        const s = created.createGain();
        const mu = created.createGain();
        m.gain.setValueAtTime(enabled ? 1 : 0, now);
        s.gain.setValueAtTime(SFX_LEVEL, now);
        mu.gain.setValueAtTime(MUSIC_LEVEL, now);
        s.connect(m); mu.connect(m); m.connect(created.destination);
        ctx = created; master = m; sfxBus = s; musicBus = mu;
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        const p = ctx.resume();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function applyMasterGain() {
    if (!ctx || !master) return;
    const now = ctx.currentTime;
    const g = master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, Number(g.value) || 0.0001), now);
    if (enabled) {
      g.exponentialRampToValueAtTime(1, now + 0.08);
    } else {
      g.exponentialRampToValueAtTime(0.0001, now + 0.08);
      g.setValueAtTime(0, now + 0.09);
    }
  }

  // ---- generic voice: oscillator -> gain envelope -> optional panner -> destination ----
  function playTone(opts) {
    if (!enabled) return;
    const c = ensureCtx();
    if (!c) return;
    const { type = 'sine', freq, endFreq = null, at = 0, time = null, attack = 0.008,
      decay = 0.2, vol = 0.2, dest = sfxBus, pan = 0 } = opts;
    if (!Number.isFinite(freq) || freq <= 0 || !dest) return;
    const t0 = time !== null ? time : c.currentTime + at;
    const endTime = t0 + Math.max(attack + decay, 0.03);
    const osc = c.createOscillator(), gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (endFreq !== null && Number.isFinite(endFreq)) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), endTime);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, endTime);
    let tail = gain;
    if (pan && typeof c.createStereoPanner === 'function') {
      const panner = c.createStereoPanner();
      panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), t0);
      gain.connect(panner); tail = panner;
    }
    osc.connect(gain); tail.connect(dest);
    osc.start(t0); osc.stop(endTime + 0.05);
    osc.onended = () => { try { osc.disconnect(); gain.disconnect(); tail.disconnect(); } catch { /* ignore */ } };
  }

  // ---- music pattern helpers (seeded, deterministic per scene) ----
  function scaleOffset(scale, degree) {
    const n = scale.length;
    const oct = Math.floor(degree / n);
    return scale[((degree % n) + n) % n] + 12 * oct;
  }

  function chordFor(scale, degree) {
    return [0, 2, 4].map((step) => scaleOffset(scale, degree + step));
  }

  function normalizeScene(sceneIndex) {
    const n = Math.trunc(Number(sceneIndex));
    const safe = Number.isFinite(n) ? n : 0;
    return ((safe % SCENES.length) + SCENES.length) % SCENES.length;
  }

  function makeLowpass(c, freq, q, when) {
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq, when);
    filter.Q.setValueAtTime(q, when);
    return filter;
  }

  // 32 eighth-note steps = four 8-step arpeggios over the 4-chord progression.
  function buildSteps(scene, sceneIndex) {
    const rng = mulberry32((0x51ed270b ^ Math.imul(sceneIndex + 1, 0x9e3779b1)) >>> 0);
    const baseArp = [0, 1, 2, 3, 2, 1, 2, 3];
    const steps = [];
    for (let i = 0; i < 32; i += 1) {
      const degree = scene.progression[Math.floor(i / 8) % scene.progression.length];
      const chord = chordFor(scene.scale, degree);
      const arp = [chord[0], chord[1], chord[2], chord[0] + 12];
      let pick = baseArp[i % 8];
      if (rng() < 0.22) pick = (pick + (rng() < 0.5 ? 1 : 3)) % 4;
      const skip = i % 8 !== 0 && scene.skip > 0 && rng() < scene.skip;
      const sparkle = rng() < scene.sparkle;
      const pan = (i % 2 === 0 ? -1 : 1) * scene.width * (0.45 + 0.55 * rng());
      steps.push({ offset: arp[pick], pan, skip, sparkle });
    }
    return steps;
  }

  function disconnectNodes(nodes) {
    for (const node of nodes) {
      try { node.disconnect(); } catch { /* ignore */ }
    }
  }

  // ---- music lifecycle: scheduler interval + lookahead, clean restart ----
  function stopMusicInternal() {
    if (musicTimer !== null) { clearInterval(musicTimer); musicTimer = null; }
    if (musicCleanup !== null) {
      clearTimeout(musicCleanup.timer);
      disconnectNodes(musicCleanup.nodes);
      musicCleanup = null;
    }
    if (!musicSession) return;
    const session = musicSession; musicSession = null;
    try {
      const g = session.gain.gain; // fade out, then disconnect the old graph
      const now = ctx.currentTime;
      g.cancelScheduledValues(now);
      g.setValueAtTime(Math.max(0.0001, Number(g.value) || 0.0001), now);
      g.exponentialRampToValueAtTime(0.0001, now + 0.12);
      const timer = setTimeout(() => {
        if (musicCleanup && musicCleanup.timer === timer) musicCleanup = null;
        disconnectNodes(session.nodes);
      }, 220);
      musicCleanup = { timer, nodes: session.nodes };
    } catch {
      disconnectNodes(session.nodes);
    }
  }

  function startMusic(sceneIndex) {
    stopMusicInternal();
    const c = ensureCtx();
    if (!c) return;
    const idx = normalizeScene(sceneIndex);
    const scene = SCENES[idx];
    const stepDur = 60 / scene.bpm / 2;
    const steps = buildSteps(scene, idx);
    const now = c.currentTime;

    // Per-session graph: plucks -> low-pass -> session gain, plus send -> feedback delay -> wet gain.
    // Pad voices -> pad low-pass -> session gain. Everything sums into the music bus.
    const sessionGain = c.createGain();
    sessionGain.gain.setValueAtTime(0.0001, now);
    sessionGain.gain.exponentialRampToValueAtTime(1, now + 0.35);
    sessionGain.connect(musicBus);

    const pluckFilter = makeLowpass(c, scene.cutoff, 0.7, now);
    pluckFilter.connect(sessionGain);

    const delay = c.createDelay(1.2);
    delay.delayTime.setValueAtTime(Math.min(1.0, Math.max(0.2, stepDur * 1.5)), now);
    const feedback = c.createGain(), wet = c.createGain();
    feedback.gain.setValueAtTime(0.26, now);
    wet.gain.setValueAtTime(0.22, now);
    pluckFilter.connect(delay);
    delay.connect(feedback); feedback.connect(delay);
    delay.connect(wet); wet.connect(sessionGain);

    const padFilter = makeLowpass(c, 520, 0.5, now);
    padFilter.connect(sessionGain);

    const session = { gain: sessionGain, nodes: [sessionGain, pluckFilter, delay, feedback, wet, padFilter] };
    musicSession = session;

    let stepIndex = 0;
    let nextTime = now + 0.12;

    const schedule = () => {
      try {
        if (musicSession !== session || !ctx || ctx.state === 'closed') return;
        const current = ctx.currentTime;
        if (nextTime < current - 0.05) nextTime = current + 0.05;
        const horizon = current + LOOKAHEAD;
        let count = 0;
        while (nextTime < horizon && count < 32) {
          const step = steps[stepIndex];
          const chordIdx = Math.floor(stepIndex / 8) % scene.progression.length;

          // Low sine pad at the start of every two bars.
          if (stepIndex % 16 === 0) {
            const padOffset = scaleOffset(scene.scale, scene.progression[chordIdx]);
            const padMid = scene.rootMidi - 12 + padOffset;
            const padLen = 16 * stepDur;
            playTone({ time: nextTime, dest: padFilter, type: 'sine', freq: hz(padMid), attack: 0.7, decay: Math.max(0.4, padLen - 0.8), vol: 0.13 });
            playTone({ time: nextTime, dest: padFilter, type: 'sine', freq: hz(padMid + 7), attack: 0.9, decay: Math.max(0.4, padLen - 1.0), vol: 0.08 });
          }

          if (!step.skip) {
            const midi = scene.rootMidi + 12 + step.offset;
            const decay = Math.max(0.22, stepDur * 2.2 * scene.release);
            playTone({ time: nextTime, dest: pluckFilter, type: scene.wave, freq: hz(midi), attack: 0.012, decay, vol: 0.24, pan: step.pan });
          }

          if (step.sparkle) {
            const sparkleMidi = scene.rootMidi + 24 + step.offset;
            playTone({ time: nextTime + 0.03, dest: pluckFilter, type: 'sine', freq: hz(sparkleMidi), attack: 0.005, decay: 0.3, vol: 0.06, pan: -step.pan * 0.8 });
          }

          nextTime += stepDur;
          stepIndex = (stepIndex + 1) % steps.length;
          count += 1;
        }
      } catch {
        /* ignore scheduling failures */
      }
    };

    schedule();
    musicTimer = setInterval(schedule, SCHEDULER_MS);
  }

  // ---- sound effects ----
  function sfxClick() {
    playTone({ type: 'triangle', freq: hz(84), attack: 0.004, decay: 0.045, vol: 0.13 });
    playTone({ type: 'sine', freq: hz(96), attack: 0.002, decay: 0.025, vol: 0.04 });
  }

  function sfxFound(combo) {
    // 3-note ascending sparkle; each combo step lifts the top note, capped at 5 semitones.
    const shift = Math.max(0, Math.min(5, Math.trunc(Number(combo) || 1) - 1));
    const base = [72, 76, 79]; // C5 E5 G5
    for (let i = 0; i < base.length; i += 1) {
      const midi = base[i] + (i === base.length - 1 ? shift : 0);
      playTone({ type: 'triangle', freq: hz(midi), at: i * 0.085, attack: 0.006, decay: 0.3, vol: 0.19 });
      playTone({ type: 'sine', freq: hz(midi) * 2, at: i * 0.085, attack: 0.004, decay: 0.17, vol: 0.06 });
    }
  }

  function sfxWrong() {
    // Soft low double thud, under 0.25s, never harsh.
    playTone({ type: 'sine', freq: 150, endFreq: 80, attack: 0.005, decay: 0.09, vol: 0.22 });
    playTone({ type: 'sine', freq: 136, endFreq: 74, at: 0.11, attack: 0.005, decay: 0.085, vol: 0.18 });
    playTone({ type: 'triangle', freq: 96, endFreq: 72, attack: 0.01, decay: 0.16, vol: 0.06 });
  }

  function sfxHint() {
    // Gentle descending twinkle, about 0.3s: G6 E6 C6.
    [91, 88, 84].forEach((midi, i) => {
      playTone({ type: 'sine', freq: hz(midi), at: i * 0.085, attack: 0.005, decay: 0.14, vol: 0.13 });
      playTone({ type: 'triangle', freq: hz(midi), at: i * 0.085, attack: 0.005, decay: 0.1, vol: 0.04 });
    });
  }

  function sfxTick(secondsLeft) {
    // Short clock tick; a touch higher in the final five seconds.
    const freq = Number(secondsLeft) <= 5 ? 1320 : 960;
    playTone({ type: 'triangle', freq, attack: 0.003, decay: 0.04, vol: 0.11 });
    playTone({ type: 'sine', freq: freq * 2, attack: 0.002, decay: 0.022, vol: 0.035 });
  }

  function sfxClear() {
    // 6-note major arpeggio with a sparkle tail, about 1.2s.
    playTone({ type: 'sine', freq: hz(48), attack: 0.02, decay: 0.7, vol: 0.1 });
    [72, 76, 79, 84, 88, 91].forEach((midi, i) => {
      playTone({ type: 'triangle', freq: hz(midi), at: i * 0.08, attack: 0.006, decay: 0.34, vol: 0.17 });
      playTone({ type: 'sine', freq: hz(midi) * 2, at: i * 0.08, attack: 0.005, decay: 0.2, vol: 0.05 });
    });
    [96, 100, 103].forEach((midi, i) => {
      playTone({ type: 'sine', freq: hz(midi), at: 0.7 + i * 0.12, attack: 0.005, decay: 0.22, vol: 0.065 });
    });
  }

  function sfxTimeUp() {
    // Descending 3-note motif, about 0.9s: G5 E5 C5.
    [79, 76, 72].forEach((midi, i) => {
      playTone({ type: 'triangle', freq: hz(midi), at: i * 0.24, attack: 0.008, decay: 0.38, vol: 0.19 });
      playTone({ type: 'sine', freq: hz(midi - 12), at: i * 0.24, attack: 0.01, decay: 0.4, vol: 0.11 });
    });
  }

  function sfxFanfare() {
    // Longer finale flourish, about 1.8s.
    playTone({ type: 'sine', freq: hz(36), attack: 0.02, decay: 1.1, vol: 0.12 });
    playTone({ type: 'triangle', freq: hz(48), attack: 0.02, decay: 0.9, vol: 0.12 });
    [72, 76, 79, 84, 88, 91, 96].forEach((midi, i) => {
      playTone({ type: 'triangle', freq: hz(midi), at: i * 0.115, attack: 0.006, decay: 0.42, vol: 0.17 });
      playTone({ type: 'sine', freq: hz(midi) * 2, at: i * 0.115, attack: 0.004, decay: 0.22, vol: 0.045 });
    });
    [84, 88, 91, 96].forEach((midi, i) => {
      playTone({ type: 'triangle', freq: hz(midi), at: 0.9 + i * 0.025, attack: 0.01, decay: 0.55, vol: 0.12 });
    });
    [96, 100, 103, 108].forEach((midi, i) => {
      playTone({ type: 'sine', freq: hz(midi), at: 1.15 + i * 0.13, attack: 0.005, decay: 0.22, vol: 0.055 });
    });
  }

  // ---- public API (every method guarded so nothing ever throws) ----
  return {
    unlock: guard(() => { ensureCtx(); }),
    setEnabled: guard((on) => { enabled = Boolean(on); applyMasterGain(); }),
    isEnabled: guard(() => enabled),
    toggle: guard(() => { enabled = !enabled; applyMasterGain(); return enabled; }),
    click: guard(sfxClick),
    found: guard(sfxFound),
    wrong: guard(sfxWrong),
    hint: guard(sfxHint),
    tick: guard(sfxTick),
    clear: guard(sfxClear),
    timeUp: guard(sfxTimeUp),
    fanfare: guard(sfxFanfare),
    startMusic: guard(startMusic),
    stopMusic: guard(stopMusicInternal),
  };
}

/** A silent stand-in with the same shape, used when staging deterministic screenshots. */
export function silentAudio() {
  const noop = () => {};
  return {
    unlock: noop,
    setEnabled: noop,
    isEnabled: () => true,
    toggle: () => true,
    click: noop,
    found: noop,
    wrong: noop,
    hint: noop,
    tick: noop,
    clear: noop,
    timeUp: noop,
    fanfare: noop,
    startMusic: noop,
    stopMusic: noop,
  };
}
