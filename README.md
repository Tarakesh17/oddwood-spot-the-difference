# oddwood-spot-the-difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Tarakesh17/oddwood-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Tarakesh17/oddwood-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Oddwood** is a hand-drawn spot-the-difference game with five original scenes, a ticking clock, combo scoring, hints, and full mouse and keyboard play. No build step, no dependencies, runs offline in one canvas.

![Oddwood — Clockwork Bakery](screenshots/1-cover.jpg)

## Play

Find every difference between the two lantern-lit pictures before the clock runs out. Click a difference in either picture, or steer the brass reticle with the keyboard and press Space to check it.

- **Five scenes, rising difficulty** — Lantern Ferry (8 spots, 110s), Moonlit Greenhouse (9, 105s), Clockwork Bakery (10, 100s), Starfall Observatory (11, 95s), The Sunken Library (12, 90s).
- **Combo scoring** — chain finds within four seconds to climb from ×1.00 to ×2.00. Each find is worth 100 × the combo multiplier.
- **Hints with a price** — three per scene; each circles a missing difference and costs 8 seconds.
- **Time pressure** — wrong clicks cost 3 seconds; in the last 15 seconds the timer turns coral and reads HURRY!, pulsing and shaking through the final 10.
- **Clear bonuses** — floor(seconds left) × 5, plus 40 for every unused hint.
- **Ranks** — from Curious Wanderer to Oddwood Legend, with your best run saved locally.

### Controls

| Action | Mouse | Keyboard |
| --- | --- | --- |
| Spot a difference | click it in either picture | arrows / WASD move the reticle, Space checks |
| Swap picture | — | Tab |
| Hint | Hint button | H |
| Pause | Pause button | Esc or P |
| Sound | Sound button | M |
| Title screen | click a scene card or Begin Adventure | ← → or 1–5, Enter |

Best score and sound preference are kept in `localStorage`. The game pauses if you switch tabs.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. `serve.ts` is a tiny static server for `game/`; any static file server works, and the game itself makes no network requests. The screenshots above were rendered straight from the game with its deterministic `?shot=...` staging mode (see `shots.json`).

## Under the hood

- `game/src/state.js` — rules and flow (title, playing, paused, cleared, time-up, finale), scoring, combos, hints and countdown; independent of drawing and DOM events.
- `game/src/render.js` and `game/src/screens.js` — draw the whole 1280×720 frame: HUD, twin picture panels, found markers, hint rings, title scene picker and overlay cards.
- `game/src/art/scene-*.js` — the five scenes, each a pure `paint(ctx, alt, clock)` function with its own difference list so the left and right pictures come from the same code.
- `game/src/art/toolkit.js` — shared canvas drawing helpers (shapes, gradients, glows, trees, gears, lanterns, textures).
- `game/src/audio.js` — WebAudio-only synth: sound effects and a small procedural loop for each scene.
- `game/src/input.js`, `layout.js`, `widgets.js`, `effects.js`, `config.js`, `shots.js`, `main.js` — input mapping, shared layout rects, widgets, particles, tuning, deterministic screenshot staging and boot.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the unchanged vendor library.

---

<sub>Entered on [make.fun](https://make.fun/?ref=kg1h8hgz&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
