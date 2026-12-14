// Phones like the Galaxy S25 report devicePixelRatio ≈ 3. Rendering canvases at
// 3x means 9x the pixels of 1x; 2x is visually identical on a phone and far cheaper.
export const MAX_DPR = 2;
export const getDpr = () => Math.min(window.devicePixelRatio || 1, MAX_DPR);

export const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

/**
 * requestAnimationFrame loop that pauses while the tab is hidden and passes a
 * clamped delta (seconds) so animations do not jump after a pause.
 */
export function createLoop(frame) {
  let id = 0;
  let running = false;
  let last = 0;

  const tick = (now) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt, now / 1000);
    id = requestAnimationFrame(tick);
  };

  const onVisibility = () => {
    cancelAnimationFrame(id);
    if (!document.hidden && running) {
      last = performance.now();
      id = requestAnimationFrame(tick);
    }
  };

  return {
    start() {
      if (running) return;
      running = true;
      last = performance.now();
      document.addEventListener('visibilitychange', onVisibility);
      id = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}

/** Sizes a 2D canvas to its CSS box at the capped DPR; returns CSS width/height. */
export function fitCanvas(canvas, ctx) {
  const dpr = getDpr();
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { width, height };
}
