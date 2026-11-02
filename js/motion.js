// Shared motion preference. Heavy effects check this before running.
const query = window.matchMedia("(prefers-reduced-motion: reduce)");

export const prefersReducedMotion = () => query.matches;

export const onMotionChange = (fn) => query.addEventListener("change", () => fn(query.matches));

export const isFinePointer = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Keep the main thread quiet while scrolling:
// - isScrolling() lets pointer effects (card tilt) ignore the mouse while the page moves under it.
//   It's a JS flag on purpose: toggling a class on <html> forces a full-page style recalc.
// - .is-offscreen pauses the looping CSS animations in sections you can't see
let scrollTimer = 0;
export const isScrolling = () => scrollTimer !== 0;

export function initScrollPerf() {
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTimer) window.dispatchEvent(new Event("scrollstart"));
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => (scrollTimer = 0), 150);
    },
    { passive: true }
  );

  const io = new IntersectionObserver((entries) =>
    entries.forEach((e) => e.target.classList.toggle("is-offscreen", !e.isIntersecting))
  );
  document.querySelectorAll("#top, main > section").forEach((el) => io.observe(el));
}
