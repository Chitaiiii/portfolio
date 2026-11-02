// Draws the hero contours on its own thread, so the animation never competes with
// scrolling, input or other animations on the page's main thread.
import { createContours } from "./contour-field.js";

const raf = self.requestAnimationFrame
  ? (cb) => self.requestAnimationFrame(cb)
  : (cb) => setTimeout(() => cb(performance.now()), 16);
const cancel = self.cancelAnimationFrame ? (id) => self.cancelAnimationFrame(id) : (id) => clearTimeout(id);

let contours = null;
let running = false;
let id = 0;

const loop = (now) => {
  if (!running) return;
  id = raf(loop);
  contours.tick(now);
};

self.onmessage = ({ data }) => {
  switch (data.type) {
    case "init":
      contours = createContours(data.canvas.getContext("2d"));
      contours.setColors(data.colors);
      contours.resize(data.w, data.h, data.dpr);
      break;
    case "resize":
      contours.resize(data.w, data.h, data.dpr);
      break;
    case "colors":
      contours.setColors(data.colors);
      contours.draw();
      break;
    case "play":
      if (running) return;
      running = true;
      contours.start(performance.now());
      id = raf(loop);
      break;
    case "pause":
      running = false;
      cancel(id);
      break;
  }
};
