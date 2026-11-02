// Scroll-triggered reveals for any element with [data-reveal].
// Children with [data-reveal] inside a [data-reveal-group] get a staggered delay.
export function initReveal(root = document) {
  const els = [...root.querySelectorAll("[data-reveal]:not(.is-visible)")];
  if (!els.length) return;

  root.querySelectorAll("[data-reveal-group]").forEach((group) => {
    // Cap the stagger so long groups don't leave the last items waiting.
    group.querySelectorAll("[data-reveal]").forEach((el, i) => el.style.setProperty("--reveal-i", Math.min(i, 3)));
  });

  if (!("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  // Track scroll speed (px/ms) so a fast flick doesn't land on half-faded content.
  let speed = 0;
  let lastY = window.scrollY;
  let lastT = performance.now();
  window.addEventListener(
    "scroll",
    () => {
      const now = performance.now();
      const dt = Math.max(now - lastT, 1);
      speed = Math.abs(window.scrollY - lastY) / dt;
      lastY = window.scrollY;
      lastT = now;
    },
    { passive: true }
  );
  const scrollingFast = () => speed > 1.5 && performance.now() - lastT < 150;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        // Fast scroll, or already well inside the viewport by the time we hear about it:
        // show it right away instead of making the reader wait.
        if (scrollingFast() || e.boundingClientRect.top < window.innerHeight * 0.6) e.target.classList.add("is-instant");
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      });
    },
    // Start slightly before the element enters, so normal scrolling never shows a gap.
    { rootMargin: "0px 0px 10% 0px", threshold: 0 }
  );
  els.forEach((el) => io.observe(el));
}
