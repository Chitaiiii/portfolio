// Trailing cursor ring. Desktop (fine pointer) only, off for reduced motion.
// The native cursor stays visible; the ring is decoration on top of it.
import { prefersReducedMotion, isFinePointer } from "./motion.js";

const INTERACTIVE = "a, button, [role='button'], input, textarea, select, summary, [data-cursor]";

export function initCursor() {
  if (!isFinePointer() || prefersReducedMotion()) return;

  const ring = document.createElement("div");
  ring.className = "cursor-ring";
  ring.setAttribute("aria-hidden", "true");
  document.body.append(ring);

  let mx = -100, my = -100, rx = mx, ry = my;
  let raf = 0;

  const loop = () => {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    raf = Math.abs(mx - rx) + Math.abs(my - ry) > 0.2 ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => raf || (raf = requestAnimationFrame(loop));

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    mx = e.clientX;
    my = e.clientY;
    ring.classList.add("is-active");
    ring.classList.toggle("is-hovering", !!e.target.closest(INTERACTIVE));
    kick();
  });
  document.addEventListener("pointerdown", () => ring.classList.add("is-down"));
  document.addEventListener("pointerup", () => ring.classList.remove("is-down"));
  document.documentElement.addEventListener("mouseleave", () => ring.classList.remove("is-active"));
}
