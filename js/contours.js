// Animated topographic contour lines behind the hero.
// Drawn in a Web Worker on an OffscreenCanvas where supported (Chrome, Edge, Firefox,
// Safari 16.4+), otherwise on the page. Either way: capped DPR, coarse grid, 60 fps (30 on
// slow devices), paused off-screen and in background tabs, and a single still frame for
// reduced-motion users.
import { prefersReducedMotion, onMotionChange } from "./motion.js";
import { createContours } from "./contour-field.js";

const readColors = () => {
  const cs = getComputedStyle(document.documentElement);
  return { line: cs.getPropertyValue("--contour").trim(), strong: cs.getPropertyValue("--contour-strong").trim() };
};

const measure = (canvas) => {
  const rect = canvas.getBoundingClientRect();
  return { w: rect.width, h: rect.height, dpr: Math.min(window.devicePixelRatio || 1, 1.5) };
};

/** Same interface as the worker, but drawing on the main thread. */
function mainThreadBackend(canvas) {
  const contours = createContours(canvas.getContext("2d"));
  let running = false;
  let raf = 0;
  // Skip redraws while the page scrolls so the scroll gets the frame budget.
  let scrolledAt = -Infinity;
  window.addEventListener("scroll", () => (scrolledAt = performance.now()), { passive: true });
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    if (now - scrolledAt < 120) return contours.start(now);
    contours.tick(now);
  };
  return {
    post(msg) {
      switch (msg.type) {
        case "init":
          contours.setColors(msg.colors);
          contours.resize(msg.w, msg.h, msg.dpr);
          break;
        case "resize":
          contours.resize(msg.w, msg.h, msg.dpr);
          break;
        case "colors":
          contours.setColors(msg.colors);
          contours.draw();
          break;
        case "play":
          if (running) return;
          running = true;
          contours.start(performance.now());
          raf = requestAnimationFrame(loop);
          break;
        case "pause":
          running = false;
          cancelAnimationFrame(raf);
          break;
      }
    },
  };
}

function workerBackend(canvas) {
  const offscreen = canvas.transferControlToOffscreen();
  const worker = new Worker(new URL("./contours-worker.js", import.meta.url), { type: "module" });
  return {
    post(msg) {
      if (msg.type === "init") worker.postMessage({ ...msg, canvas: offscreen }, [offscreen]);
      else worker.postMessage(msg);
    },
  };
}

export function initContours(canvas) {
  if (!canvas) return;

  let backend;
  try {
    backend = "transferControlToOffscreen" in canvas && "OffscreenCanvasRenderingContext2D" in window
      ? workerBackend(canvas)
      : mainThreadBackend(canvas);
  } catch {
    backend = mainThreadBackend(canvas);
  }

  let visible = true;
  let playing = false;
  const play = () => {
    if (playing || prefersReducedMotion() || !visible || document.hidden) return;
    playing = true;
    backend.post({ type: "play" });
  };
  const pause = () => {
    if (!playing) return;
    playing = false;
    backend.post({ type: "pause" });
  };

  backend.post({ type: "init", colors: readColors(), ...measure(canvas) });

  let first = true;
  new ResizeObserver(() => {
    if (first) return void (first = false); // init already sized it
    backend.post({ type: "resize", ...measure(canvas) });
  }).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visible ? play() : pause();
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => (document.hidden ? pause() : play()));
  document.addEventListener("themechange", () => backend.post({ type: "colors", colors: readColors() }));
  onMotionChange((reduced) => (reduced ? pause() : play()));

  play();
}
