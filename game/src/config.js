// config.js — Oddwood's tuning numbers, palette and font stacks in one place.

export const TUNING = {
  findPoints: 100,
  comboWindow: 4.0,
  comboStep: 0.25,
  comboMax: 5,
  wrongTimePenalty: 3,
  hintCharges: 3,
  hintTimeCost: 8,
  hintDuration: 3.6,
  hintMinTime: 1,
  hitGrace: 12,
  clearTimeBonusPerSecond: 5,
  clearHintBonus: 40,
  lowTime: 15,
  criticalTime: 10,
  reticleSpeed: 330,
  reticleFineSpeed: 140,
  storageKeys: {
    best: 'oddwood.best.v1',
    sound: 'oddwood.sound.v1',
  },
};

/** Score multiplier for a combo count (1-based, capped at comboMax). */
export function comboMultiplier(combo) {
  const c = Math.max(1, Math.min(combo, TUNING.comboMax));
  return 1 + (c - 1) * TUNING.comboStep;
}

export const COLORS = {
  night: '#0d0f2b',
  nightDeep: '#080a1e',
  indigo: '#1a1846',
  plum: '#2a1c56',
  ink: '#17122b',
  inkSoft: '#272046',
  cream: '#fff4dc',
  creamDim: '#d9cdb4',
  muted: '#9b93c4',
  gold: '#ffc94d',
  goldDeep: '#f2a72e',
  amber: '#ffb454',
  coral: '#ff6b5a',
  coralDeep: '#e04a45',
  mint: '#5fe3b4',
  teal: '#35c2b0',
  sky: '#6fd6ff',
  violet: '#a586ff',
  rose: '#ff8fb1',
  card: 'rgba(24, 21, 56, 0.86)',
  cardLine: 'rgba(255, 244, 220, 0.14)',
  cardLineStrong: 'rgba(255, 201, 77, 0.7)',
};

export const FONTS = {
  display: "'Iowan Old Style', 'Palatino Linotype', Palatino, 'Book Antiqua', Georgia, serif",
  ui: "'Avenir Next', 'Segoe UI', 'Trebuchet MS', system-ui, sans-serif",
  digits: "'SF Mono', 'Cascadia Code', Menlo, Consolas, monospace",
};

export const DIFFICULTY_LABELS = ['Gentle', 'Warming Up', 'Sharp Eyes', 'Tricky', 'Master Spy'];

export const RANKS = [
  { min: 8600, title: 'Oddwood Legend', note: 'Every lantern bows as you pass.' },
  { min: 7000, title: 'Master Observer', note: 'Nothing slips past those eyes.' },
  { min: 5200, title: 'Lantern Keeper', note: 'The woods know your lantern by heart.' },
  { min: 3200, title: 'Sharp-Eyed Scout', note: 'A fine eye for curious corners.' },
  { min: 0, title: 'Curious Cub', note: 'Every explorer starts with a first look.' },
];
