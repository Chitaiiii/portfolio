// Topographic contour renderer (marching squares over drifting noise).
// No DOM access, so the same code runs in a Web Worker (OffscreenCanvas) or on the page.

/* ---- Small 2D gradient noise (Perlin-style) ---- */
const perm = new Uint8Array(512);
{
  const p = [...Array(256).keys()];
  let seed = 1337;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const grad = (h, x, y) => {
  switch (h & 7) {
    case 0: return x + y;
    case 1: return -x + y;
    case 2: return x - y;
    case 3: return -x - y;
    case 4: return x;
    case 5: return -x;
    case 6: return y;
    default: return -y;
  }
};
function noise(x, y) {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;
  x -= Math.floor(x);
  y -= Math.floor(y);
  const u = fade(x);
  const v = fade(y);
  const a = perm[X] + Y;
  const b = perm[X + 1] + Y;
  const n00 = grad(perm[a], x, y);
  const n10 = grad(perm[b], x - 1, y);
  const n01 = grad(perm[a + 1], x, y - 1);
  const n11 = grad(perm[b + 1], x - 1, y - 1);
  return (n00 + u * (n10 - n00)) * (1 - v) + (n01 + u * (n11 - n01)) * v;
}

const LEVELS = 14;
const MAX_FPS = 60;

/**
 * Owns one 2D context. The host calls resize()/setColors(), and either tick(now) from its
 * own animation loop or draw() for a single still frame.
 */
export function createContours(ctx) {
  let w = 0, h = 0, cell = 16, cols = 0, rows = 0, field = null;
  let colors = { line: "transparent", strong: "transparent" };
  let t = Math.random() * 100;
  let fps = MAX_FPS;
  let cost = 0;
  let last = 0;

  function resize(width, height, dpr) {
    w = width;
    h = height;
    ctx.canvas.width = Math.round(w * dpr);
    ctx.canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = w < 700 ? 20 : 16;
    cols = Math.ceil(w / cell) + 1;
    rows = Math.ceil(h / cell) + 1;
    field = new Float32Array(cols * rows);
    draw();
  }

  function sample(time) {
    const s = 0.0026; // terrain scale
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = i * cell * s;
        const y = j * cell * s;
        field[j * cols + i] =
          noise(x + time * 0.05, y - time * 0.02) * 0.65 + noise(x * 2.1 - time * 0.03 + 40, y * 2.1 + time * 0.04) * 0.35;
      }
    }
  }

  function draw() {
    if (!field) return;
    sample(t);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;

    for (let l = 0; l < LEVELS; l++) {
      const iso = -0.55 + (l / (LEVELS - 1)) * 1.1;
      // Every 5th line is an "index contour", drawn stronger, like a real topo map.
      ctx.strokeStyle = l % 5 === 2 ? colors.strong : colors.line;
      ctx.beginPath();
      for (let j = 0; j < rows - 1; j++) {
        const y = j * cell;
        for (let i = 0; i < cols - 1; i++) {
          const a = field[j * cols + i];
          const b = field[j * cols + i + 1];
          const c = field[(j + 1) * cols + i + 1];
          const d = field[(j + 1) * cols + i];
          const idx = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
          if (idx === 0 || idx === 15) continue;

          // Edge crossing points, inlined so the hot loop allocates nothing.
          const x = i * cell;
          const tx = x + (cell * (iso - a)) / (b - a);
          const ry = y + (cell * (iso - b)) / (c - b);
          const bx = x + (cell * (iso - d)) / (c - d);
          const ly = y + (cell * (iso - a)) / (d - a);
          const yb = y + cell;
          const xr = x + cell;
          switch (idx) {
            case 1: case 14: ctx.moveTo(x, ly); ctx.lineTo(bx, yb); break;
            case 2: case 13: ctx.moveTo(bx, yb); ctx.lineTo(xr, ry); break;
            case 3: case 12: ctx.moveTo(x, ly); ctx.lineTo(xr, ry); break;
            case 4: case 11: ctx.moveTo(tx, y); ctx.lineTo(xr, ry); break;
            case 5: ctx.moveTo(x, ly); ctx.lineTo(tx, y); ctx.moveTo(bx, yb); ctx.lineTo(xr, ry); break;
            case 6: case 9: ctx.moveTo(tx, y); ctx.lineTo(bx, yb); break;
            case 7: case 8: ctx.moveTo(x, ly); ctx.lineTo(tx, y); break;
            case 10: ctx.moveTo(tx, y); ctx.lineTo(xr, ry); ctx.moveTo(x, ly); ctx.lineTo(bx, yb); break;
          }
        }
      }
      ctx.stroke();
    }
  }

  return {
    resize,
    draw,
    setColors(c) {
      colors = c;
    },
    /** Call once when (re)starting the loop so the drift doesn't jump. */
    start(now) {
      last = now;
    },
    /** Call every animation frame; draws at up to 60 fps (30 on slow devices). */
    tick(now) {
      // Small tolerance so 60 Hz screens don't skip every other vsync.
      if (now - last < 1000 / fps - 2) return;
      t += Math.min(now - last, 100) / 1000;
      last = now;
      const t0 = performance.now();
      draw();
      // Slow device: if frames average over ~8 ms of work, settle at 30 fps.
      cost = cost * 0.9 + (performance.now() - t0) * 0.1;
      if (fps === MAX_FPS && cost > 8) fps = 30;
    },
  };
}
