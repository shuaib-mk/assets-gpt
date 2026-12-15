/** Rolling FPS readout; exposes window.__fps for automated checks. */
export function fpsMeter(el) {
  const times = [];
  const stats = { fps: 0, worstFrameMs: 0, samples: 0 };
  window.__fps = stats;
  let last = performance.now();
  const tick = (now) => {
    const dt = now - last;
    last = now;
    times.push(dt);
    if (times.length > 120) times.shift();
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    stats.fps = Math.round(1000 / avg);
    stats.worstFrameMs = Math.round(Math.max(...times) * 10) / 10;
    stats.samples = times.length;
    if (el) el.textContent = `${stats.fps} fps`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return stats;
}
