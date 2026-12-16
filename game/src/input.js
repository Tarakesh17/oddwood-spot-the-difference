// input.js — translates real browser pointer and keyboard events into logical frame
// coordinates (1280x720) and forwards them to the state machine. It also keeps the
// cursor honest: pointer over anything clickable, default everywhere else.

import { BAR, PANELS, PANEL_SIDES, TITLE, locateInPanels, overlayButtons, pointInRect, sceneCardRect } from './layout.js';
import { VIEW } from './layout.js';

/** Convert a pointer event to logical 1280x720 coordinates using the canvas' on-screen box. */
function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return { x: 0, y: 0 };
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

/** True when the logical point sits on something clickable in the current phase. */
export function isInteractive(state, x, y) {
  if (state.phase === 'title') {
    if (pointInRect(x, y, TITLE.begin)) return true;
    for (let i = 0; i < 5; i++) {
      if (pointInRect(x, y, sceneCardRect(i))) return true;
    }
    return false;
  }
  if (state.phase === 'playing') {
    if (pointInRect(x, y, BAR.hint) || pointInRect(x, y, BAR.pause) || pointInRect(x, y, BAR.sound)) return true;
    for (const side of PANEL_SIDES) {
      if (pointInRect(x, y, PANELS[side])) return true;
    }
    return false;
  }
  for (const btn of overlayButtons(state.phase)) {
    if (pointInRect(x, y, btn.rect)) return true;
  }
  return false;
}

/**
 * Wire pointer + keyboard listeners. `api` is the state machine from createState().
 * Returns a detach function for symmetry (the game never detaches during play).
 */
export function attachInput(canvas, api) {
  const state = api.state;
  let lastPointer = { x: -1, y: -1 };

  const refreshCursor = (x, y) => {
    canvas.style.cursor = state.pointer.inside && isInteractive(state, x, y) ? 'pointer' : 'default';
  };

  const onPointerMove = (event) => {
    const { x, y } = toLogical(canvas, event);
    lastPointer = { x, y };
    state.pointer.x = x;
    state.pointer.y = y;
    state.pointer.inside = true;
    if (state.phase === 'playing') {
      const hit = locateInPanels(x, y);
      if (hit) state.showReticle = false;
    }
    refreshCursor(x, y);
  };

  const onPointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    const { x, y } = toLogical(canvas, event);
    state.pointer.x = x;
    state.pointer.y = y;
    state.pointer.inside = true;
    state.pointer.down = true;
    api.clickAt(x, y);
    refreshCursor(x, y);
    event.preventDefault();
  };

  const onPointerUp = () => {
    state.pointer.down = false;
  };

  const onPointerLeave = () => {
    state.pointer.inside = false;
    state.pointer.down = false;
    canvas.style.cursor = 'default';
  };

  const onKeyDown = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const handled = api.keyDown(event.key, { repeat: event.repeat });
    const isSpace = event.key === ' ' || event.key === 'Spacebar';
    const isArrow = event.key.startsWith('Arrow');
    // Stop the page from scrolling or tabbing away when the game consumed the key.
    if (handled || isSpace || isArrow || event.key === 'Tab') {
      if (handled) event.preventDefault();
    }
    refreshCursor(lastPointer.x, lastPointer.y);
  };

  const onKeyUp = (event) => {
    api.keyUp(event.key);
  };

  const onBlur = () => {
    api.blur();
  };

  const onVisibility = () => {
    if (document.hidden) {
      api.blur();
      if (state.phase === 'playing') api.pause();
    }
  };

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointercancel', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', onVisibility);

  return function detach() {
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointercancel', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
