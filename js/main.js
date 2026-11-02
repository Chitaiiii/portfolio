import { initTheme } from "./theme.js";
import { initNav } from "./nav.js";
import { initHero } from "./hero.js";
import { initSections } from "./sections.js";
import { initContours } from "./contours.js";
import { initCursor } from "./cursor.js";
import { initReveal } from "./reveal.js";
import { initScrollPerf } from "./motion.js";

initTheme();
initHero();
initSections(); // must run before reveal so new elements get observed
initNav();
initReveal();
initCursor();
initScrollPerf();

// The background is decorative: start it once the browser is idle so it never competes with first paint.
const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 200));
const startContours = () => idle(() => initContours(document.getElementById("contours")));
if (document.readyState === "complete") setTimeout(startContours, 600);
else window.addEventListener("load", () => setTimeout(startContours, 600), { once: true });
