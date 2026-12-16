// scenes.js — the ordered catalogue of Oddwood's five hand-painted scenes.
// Each scene exposes { id, index, title, blurb, difficulty, timeLimit, seed, diffs, paint }.
// `diffs` are the spot-the-difference targets in 606x548 scene coordinates; `paint(ctx, alt, t)`
// draws the base picture, and calls alt(id) to decide whether to draw the altered detail.

import { lanternFerry } from './scene-lantern-ferry.js';
import { moonlitGreenhouse } from './scene-moonlit-greenhouse.js';
import { clockworkBakery } from './scene-clockwork-bakery.js';
import { starfallObservatory } from './scene-starfall-observatory.js';
import { sunkenLibrary } from './scene-sunken-library.js';

export const SCENES = [
  lanternFerry,
  moonlitGreenhouse,
  clockworkBakery,
  starfallObservatory,
  sunkenLibrary,
];

export const TOTAL_DIFFS = SCENES.reduce((sum, scene) => sum + scene.diffs.length, 0);

/** Every scene has its own `alt` predicate: the left panel never alters, the right always does. */
export function leftVariant() {
  return false;
}

export function rightVariant() {
  return true;
}
