import { profile, projects } from "../data/content.js";
import { prefersReducedMotion } from "./motion.js";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/<>_+=";
const randomGlyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];

export function initHero() {
  const hero = document.getElementById("top");

  bindText();
  bindLinks();
  renderReadout();
  renderRadar();
  const chars = renderName();

  // Kick off the entrance after the fonts are ready so letters don't reflow mid-animation.
  const start = () => {
    hero.classList.add("is-ready");
    if (prefersReducedMotion()) {
      showRolesStatic();
      return;
    }
    scramble(chars);
    typeRoles();
  };
  const fontsReady = document.fonts?.ready ?? Promise.resolve();
  Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(start);
}

/* ---------- Data binding ---------- */

function bindText() {
  const values = {
    availability: profile.availability,
    headline: profile.headline,
    "roles-text": profile.roles.join(", "),
  };
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const v = values[el.dataset.bind];
    if (v) el.textContent = v;
  });
}

function bindLinks() {
  document.querySelectorAll("[data-href]").forEach((el) => {
    const href = profile.links[el.dataset.href];
    if (href) el.href = href;
  });
}

function renderReadout() {
  const dl = document.querySelector("[data-readout]");
  if (!dl) return;
  const rows = [
    ["PROGRAM", `${profile.program}, ${profile.year}`],
    ["SCHOOL", profile.school],
    ["GRAD", `Expected ${profile.graduation}`],
    ["SPECIALTIES", (profile.specialties || []).map((s) => s.short || s.title)],
  ];
  dl.innerHTML = "";
  rows.forEach(([k, v]) => {
    const row = document.createElement("div");
    row.className = "readout__row";
    row.innerHTML = `<dt></dt><dd></dd>`;
    row.firstChild.textContent = k;
    if (Array.isArray(v)) {
      const list = document.createElement("ul");
      list.className = "readout__tags";
      v.forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t;
        list.append(li);
      });
      row.lastChild.append(list);
    } else {
      row.lastChild.textContent = v;
    }
    dl.append(row);
  });
}

/* ---------- Radar ---------- */

function renderRadar() {
  const list = document.querySelector("[data-radar]");
  if (!list) return;
  const sweep = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--sweep-dur")) || 6;

  projects
    .filter((p) => p.featured && p.radar)
    .forEach((p) => {
      const { angle, r, label } = p.radar;
      const rad = (angle * Math.PI) / 180;
      const x = 50 + Math.sin(rad) * r * 50;
      const y = 50 - Math.cos(rad) * r * 50;

      const li = document.createElement("li");
      li.className = "blip" + (p.flagship ? " blip--flagship" : "") + (angle > 180 ? " blip--left" : "");
      li.style.setProperty("--x", `${x}%`);
      li.style.setProperty("--y", `${y}%`);
      // Peak glow lands exactly as the sweep passes this angle.
      li.style.setProperty("--hit", `${(angle / 360) * sweep}s`);

      const a = document.createElement("a");
      a.className = "blip__link";
      a.href = `#project-${p.id}`;
      // Accessible name starts with the visible label (WCAG 2.5.3)
      a.setAttribute("aria-label", label && label !== p.title ? `${label}: ${p.title}` : p.title);
      a.innerHTML = `<span class="blip__dot"></span><span class="blip__label" aria-hidden="true"></span>`;
      a.lastChild.textContent = label || p.title;
      // Until stage 2 adds project cards, fall back to the projects section.
      a.addEventListener("click", (e) => {
        if (!document.getElementById(`project-${p.id}`)) {
          e.preventDefault();
          document.getElementById("projects")?.scrollIntoView();
        }
      });

      li.append(a);
      list.append(li);
    });
}

/* ---------- Name: staggered scramble-decode ---------- */

function renderName() {
  const h1 = document.querySelector("[data-name]");
  const chars = [];
  h1.innerHTML = "";

  // Screen readers get the plain name; the animated letters are hidden from them.
  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = profile.name;
  h1.append(sr);

  profile.nameLines.forEach((line) => {
    const lineEl = document.createElement("span");
    lineEl.className = "hero__name-line";
    lineEl.setAttribute("aria-hidden", "true");
    line.split(" ").forEach((word, wi) => {
      if (wi > 0) lineEl.append(" ");
      const w = document.createElement("span");
      w.className = "word";
      [...word].forEach((c) => {
        const s = document.createElement("span");
        s.className = "ch";
        s.textContent = c;
        if (!prefersReducedMotion()) s.classList.add("is-hidden");
        w.append(s);
        chars.push(s);
      });
      lineEl.append(w);
    });
    h1.append(lineEl);
  });
  return chars;
}

function scramble(chars) {
  const START = 200; // ms after hero entrance begins
  const STAGGER = 38; // ms between letters appearing
  const DECODE = 420; // ms each letter spends scrambling
  const TICK = 55; // glyph change rate

  const plan = chars.map((el, i) => {
    const appear = START + i * STAGGER;
    return { el, appear, settle: appear + DECODE + Math.random() * 260, state: 0 };
  });

  let t0 = null;
  let lastTick = 0;
  const frame = (now) => {
    t0 ??= now;
    const t = now - t0;
    const tick = now - lastTick > TICK;
    if (tick) lastTick = now;
    let pending = 0;

    for (const p of plan) {
      if (p.state === 2) continue;
      pending++;
      if (t >= p.settle) {
        p.el.classList.remove("is-scrambling", "is-hidden");
        p.el.classList.add("is-done");
        p.el.removeAttribute("data-g");
        p.state = 2;
      } else if (t >= p.appear) {
        if (p.state === 0) {
          p.el.classList.remove("is-hidden");
          p.el.classList.add("is-scrambling");
          p.state = 1;
        }
        if (tick) p.el.dataset.g = randomGlyph();
      }
    }
    if (pending) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* ---------- Role line: typed rotation ---------- */

function typeRoles() {
  const el = document.querySelector("[data-typed]");
  if (!el) return;
  const roles = profile.roles;
  const TYPE = 55;
  const DELETE = 28;
  const HOLD = 1900;
  let i = 0;

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const run = async () => {
    await wait(1100); // let the name finish first
    for (;;) {
      const word = roles[i % roles.length];
      for (let n = 1; n <= word.length; n++) {
        el.textContent = word.slice(0, n);
        await wait(TYPE + Math.random() * 40);
      }
      await wait(HOLD);
      for (let n = word.length; n >= 0; n--) {
        el.textContent = word.slice(0, n);
        await wait(DELETE);
      }
      await wait(250);
      i++;
    }
  };
  run();
}

function showRolesStatic() {
  const el = document.querySelector("[data-typed]");
  if (!el) return;
  el.textContent = profile.roles.join(" · ");
  el.closest(".hero__role")?.classList.add("is-static");
}
