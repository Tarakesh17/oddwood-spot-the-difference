// layout.js — every fixed rectangle and hit target in Oddwood's 1280x720 logical frame.
// Renderers draw to these rectangles and the input mapper hit-tests the same ones, so the
// pixels on screen and the clickable areas can never drift apart.

export const VIEW = { width: 1280, height: 720 };

/** Each scene is painted in its own 606x548 coordinate space, then shown twice side by side. */
export const SCENE = { width: 606, height: 548 };

export const PANEL_SIDES = ['left', 'right'];

export const PANELS = {
  left: { x: 25, y: 100, width: SCENE.width, height: SCENE.height },
  right: { x: 649, y: 100, width: SCENE.width, height: SCENE.height },
};

export const HUD = {
  brand: { x: 26, y: 18 },
  scene: { cx: 640, labelY: 36, titleY: 72 },
  timer: { x: 818, y: 14, width: 176, height: 74 },
  remaining: { x: 1004, y: 14, width: 251, height: 74 },
};

export const BAR = {
  score: { x: 26, y: 666 },
  legend: { x: 340, y: 690 },
  hint: { x: 846, y: 661, width: 170, height: 46 },
  pause: { x: 1026, y: 661, width: 112, height: 46 },
  sound: { x: 1148, y: 661, width: 107, height: 46 },
};

export const TITLE = {
  cardY: 200,
  cardWidth: 212,
  cardHeight: 268,
  cardGap: 16,
  startX: 78,
  begin: { x: 480, y: 500, width: 320, height: 62 },
  howtoY: 592,
};

/** The clickable rectangle of scene card `index` on the title screen. */
export function sceneCardRect(index) {
  return {
    x: TITLE.startX + index * (TITLE.cardWidth + TITLE.cardGap),
    y: TITLE.cardY,
    width: TITLE.cardWidth,
    height: TITLE.cardHeight,
  };
}

/** Overlay card rectangles: screens.js draws them, input.js hit-tests their buttons. */
export const OVERLAY = {
  clear: {
    card: { x: 384, y: 176, width: 512, height: 388 },
    next: { x: 520, y: 486, width: 240, height: 54 },
  },
  timeup: {
    card: { x: 384, y: 176, width: 512, height: 388 },
    retry: { x: 432, y: 486, width: 198, height: 54 },
    title: { x: 650, y: 486, width: 198, height: 54 },
  },
  pause: {
    card: { x: 420, y: 168, width: 440, height: 404 },
    resume: { x: 530, y: 350, width: 220, height: 52 },
    restart: { x: 530, y: 414, width: 220, height: 52 },
    quit: { x: 530, y: 478, width: 220, height: 52 },
  },
  finale: {
    card: { x: 240, y: 76, width: 800, height: 432 },
    again: { x: 426, y: 528, width: 204, height: 54 },
    title: { x: 650, y: 528, width: 204, height: 54 },
  },
};

/** Buttons active on each overlay phase, in draw order (primary first). */
export function overlayButtons(phase) {
  if (phase === 'cleared') return [{ id: 'next', label: 'Next Scene', kind: 'primary', rect: OVERLAY.clear.next }];
  if (phase === 'timeup') {
    return [
      { id: 'retry', label: 'Retry Scene', kind: 'primary', rect: OVERLAY.timeup.retry },
      { id: 'quit', label: 'Back to Title', kind: 'ghost', rect: OVERLAY.timeup.title },
    ];
  }
  if (phase === 'paused') {
    return [
      { id: 'resume', label: 'Resume', kind: 'primary', rect: OVERLAY.pause.resume },
      { id: 'restart', label: 'Restart Scene', kind: 'ghost', rect: OVERLAY.pause.restart },
      { id: 'quit', label: 'Quit to Title', kind: 'ghost', rect: OVERLAY.pause.quit },
    ];
  }
  if (phase === 'finale') {
    return [
      { id: 'again', label: 'Play Again', kind: 'primary', rect: OVERLAY.finale.again },
      { id: 'quit', label: 'Back to Title', kind: 'ghost', rect: OVERLAY.finale.title },
    ];
  }
  return [];
}

/** Which panel (if any) a logical point lies in, with the point in scene coordinates. */
export function locateInPanels(x, y) {
  for (const side of PANEL_SIDES) {
    const p = PANELS[side];
    if (x >= p.x && x <= p.x + p.width && y >= p.y && y <= p.y + p.height) {
      return { side, sx: x - p.x, sy: y - p.y };
    }
  }
  return null;
}

/** Scene point → logical screen point for a panel side. */
export function panelPoint(side, sx, sy) {
  const p = PANELS[side];
  return { x: p.x + sx, y: p.y + sy };
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}
