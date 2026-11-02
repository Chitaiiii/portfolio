// Renders every section below the hero from data/content.js.
import { profile, projects, claude, skills, certifications, timeline } from "../data/content.js";
import { isScrolling } from "./motion.js";

/* ---------- helpers ---------- */

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const isTodo = (v) => v == null || (typeof v === "string" && v.startsWith("TODO"));
const todo = (text) => `<span class="todo">${esc(String(text).replace(/^TODO:\s*/, ""))}</span>`;
const textOr = (v, fallback) => (isTodo(v) ? todo(v ?? fallback) : esc(v));

const ICON = {
  arrow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.82 1.19 3.08 0 4.41-2.7 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>`,
};

const STATUS = {
  live: ["badge--live", "Live"],
  dev: ["badge--dev", "In development"],
  private: ["badge--private", "Private"],
  school: ["badge--school", "School project"],
};

function badges(p) {
  const out = [];
  if (STATUS[p.status]) out.push(`<span class="badge ${STATUS[p.status][0]}">${STATUS[p.status][1]}</span>`);
  else out.push(todo("status"));
  if (p.repo?.private && p.status !== "private") out.push(`<span class="badge badge--private">Private repo</span>`);
  return out.join("");
}

const external = (href, label, icon = ICON.arrow) =>
  `<a class="text-link" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)} ${icon}<span class="sr-only"> (opens in a new tab)</span></a>`;

function linkList(p) {
  const out = p.links.filter((l) => l.href).map((l) => external(l.href, l.label));
  if (p.repo?.href) out.push(external(p.repo.href, "GitHub", ICON.github));
  else if (p.repo?.private) out.push(`<span class="text-link muted-note">Private repo — demo on request</span>`);
  else if (p.repo?.note) out.push(`<span class="text-link muted-note">${esc(p.repo.note)}</span>`);
  else out.push(todo("repo or demo link"));
  return out.join("");
}

const chips = (items, label) =>
  `<ul class="chip-list" aria-label="${esc(label)}">${items.map((s, i) => `<li class="chip" style="--c:${i}">${esc(s)}</li>`).join("")}</ul>`;

const img = (p, eager = false) =>
  `<div class="media"><img src="${esc(p.image)}" alt="${esc(p.imageAlt)}" width="1200" height="750" ${
    eager ? "" : 'loading="lazy"'
  } decoding="async"></div>`;

/* ---------- About ---------- */

// Age from the birthdate, so it stays correct every year.
function currentAge(iso) {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  const now = new Date();
  const hadBirthday = now.getMonth() + 1 > m || (now.getMonth() + 1 === m && now.getDate() >= d);
  return now.getFullYear() - y - (hadBirthday ? 0 : 1);
}

function renderAbout() {
  const age = currentAge(profile.birthdate);
  const text = document.querySelector("[data-about]");
  text.innerHTML = Array.isArray(profile.about)
    ? profile.about.map((p) => `<p>${esc(p.replace("{age}", age ?? ""))}</p>`).join("")
    : todo("About text");

  const photo = document.querySelector("[data-photo]");
  if (profile.photo) {
    photo.src = profile.photo;
    photo.alt = profile.photoAlt || profile.name;
  } else {
    photo.closest(".portrait").hidden = true;
  }
  document.querySelector("[data-photo-caption]").innerHTML = [profile.nickname, age && `Age ${age}`, "PH"]
    .filter(Boolean)
    .map(esc)
    .join('<span aria-hidden="true"> · </span>');

  document.querySelector("[data-specialty-list]").innerHTML = profile.specialties
    .map(
      (s, i) =>
        `<li class="spec" data-reveal><span class="spec__num">${String(i + 1).padStart(2, "0")}</span><h4 class="spec__title">${esc(s.title)}</h4><p class="spec__body">${esc(s.body)}</p></li>`
    )
    .join("");

  // Counts come straight from the data, so they stay honest as you add things.
  const counts = [
    [projects.filter((p) => p.featured).length, "Featured projects"],
    [certifications.length, "Certifications"],
    [skills.find((g) => g.group === "Languages")?.items.length ?? 0, "Languages"],
  ];
  document.querySelector("[data-counts]").innerHTML = counts
    .map(([n, label]) => `<div><dd>${n}</dd><dt>${esc(label)}</dt></div>`)
    .join("");
}

/* ---------- Projects ---------- */

function renderFlagship(p) {
  const c = p.caseStudy;
  const el = document.querySelector("[data-flagship]");
  el.innerHTML = `
    <article class="card flagship" id="project-${esc(p.id)}" data-reveal>
      <div class="flagship__top">
        ${img(p)}
        <div class="flagship__intro">
          <div class="flagship__kicker">${(p.tags || []).map((t) => `<span class="badge badge--dev">${esc(t)}</span>`).join("")}${badges(p)}</div>
          ${p.tagline ? `<p class="flagship__tagline">${esc(p.tagline)}</p>` : ""}
          <h3 class="flagship__title">${esc(p.title)}</h3>
          <p class="flagship__pitch">${esc(p.pitch)}</p>
          ${p.summary ? `<p class="project__pitch">${esc(p.summary)}</p>` : ""}
          ${p.statusNote ? `<p class="flagship__note">${esc(p.statusNote)}</p>` : ""}
          ${chips(p.stack, "Tech stack")}
        </div>
      </div>
      <div class="case">
        <section class="case__step"><h4 class="case__label">01 · Problem</h4><p>${textOr(c.problem)}</p></section>
        <section class="case__step"><h4 class="case__label">02 · Architecture</h4>
          <ol class="arch">${c.architecture.map((a) => `<li>${esc(a)}</li>`).join("")}</ol></section>
        <section class="case__step"><h4 class="case__label">03 · My role</h4><p>${caseRole(c.role)}</p></section>
        <section class="case__step"><h4 class="case__label">04 · Challenges</h4>
          ${c.challenges.map((ch) => `<div class="challenge"><h4>${textOr(ch.title)}</h4><p>${textOr(ch.body)}</p></div>`).join("")}</section>
      </div>
      <div class="flagship__foot">
        <div class="project__actions" style="padding:0;border:0">${linkList(p)}</div>
        <button class="btn" type="button" data-open="${esc(p.id)}">Full case study</button>
      </div>
    </article>`;
}

// The role text can mix fact and TODO ("Team leader ... TODO: list what you built").
function caseRole(role) {
  const i = role.indexOf("TODO");
  return i < 0 ? esc(role) : `${esc(role.slice(0, i))}${todo(role.slice(i))}`;
}

function projectCard(p) {
  return `
    <li data-reveal>
      <article class="card project" id="project-${esc(p.id)}" data-tilt>
        ${img(p)}
        <div class="project__body">
          <div class="project__meta">${badges(p)}</div>
          <h3 class="project__title"><button class="project__open" type="button" data-open="${esc(p.id)}">${esc(p.title)}</button></h3>
          <p class="project__pitch">${esc(p.pitch)}</p>
          ${chips(p.stack, "Tech stack")}
        </div>
        <div class="project__actions">${linkList(p)}<span class="project__more" aria-hidden="true">Details +</span></div>
      </article>
    </li>`;
}

function renderProjects() {
  const flagship = projects.find((p) => p.flagship);
  if (flagship) renderFlagship(flagship);
  document.querySelector("[data-projects]").innerHTML = projects
    .filter((p) => p.featured && !p.flagship)
    .map(projectCard)
    .join("");
  document.querySelector("[data-more-projects]").innerHTML = projects
    .filter((p) => !p.featured)
    .map(projectCard)
    .join("");
}

/* ---------- Modal ---------- */

function modalContent(p) {
  const c = p.caseStudy;
  const block = (title, html) => `<section><h3>${title}</h3>${html}</section>`;
  return `
    ${img(p, true)}
    <div class="modal__content">
      <div class="project__meta">${badges(p)}</div>
      <div>
        ${p.tagline ? `<p class="flagship__tagline">${esc(p.tagline)}</p>` : ""}
        <h2 class="modal__title" id="modal-title">${esc(p.title)}</h2>
      </div>
      <p style="font-size:var(--step-1);color:var(--text)">${esc(p.pitch)}</p>
      ${p.details ? `<p>${esc(p.details)}</p>` : ""}
      ${p.statusNote ? `<p class="flagship__note">${esc(p.statusNote)}</p>` : ""}
      ${c ? block("Problem", `<p>${textOr(c.problem)}</p>`) : ""}
      ${c ? block("Architecture", `<ol class="arch">${c.architecture.map((a) => `<li>${esc(a)}</li>`).join("")}</ol>`) : ""}
      ${c ? block("My role", `<p>${caseRole(c.role)}</p>`) : ""}
      ${c ? block("Challenges", c.challenges.map((ch) => `<div class="challenge"><h4>${textOr(ch.title)}</h4><p>${textOr(ch.body)}</p></div>`).join("")) : ""}
      ${block("Tech stack", chips(p.stack, "Tech stack"))}
      ${block("Links", `<div class="modal__links">${linkList(p)}</div>`)}
    </div>`;
}

function initModal() {
  const dialog = document.getElementById("project-modal");
  const body = dialog.querySelector("[data-modal-body]");
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let opener = null;

  const close = () => {
    if (!dialog.open) return;
    if (reduced()) return dialog.close();
    dialog.classList.add("is-closing");
    dialog.addEventListener(
      "animationend",
      () => {
        dialog.classList.remove("is-closing");
        dialog.close();
      },
      { once: true }
    );
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open]");
    if (btn) {
      const p = projects.find((x) => x.id === btn.dataset.open);
      if (!p) return;
      opener = btn;
      body.innerHTML = modalContent(p);
      dialog.showModal();
      dialog.querySelector(".modal__panel").scrollTop = 0;
      return;
    }
    // Clicking the card itself (but not a link inside it) opens it too
    const card = e.target.closest(".project");
    if (card && !e.target.closest("a, button")) card.querySelector("[data-open]")?.click();
  });

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog || e.target.closest("[data-modal-close]")) close();
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });
  dialog.addEventListener("close", () => opener?.focus());
}

/* ---------- Claude ---------- */

const SPECIALTY_ICONS = [
  // terminal
  `<path d="M4 6h28v24H4z"/><path d="m10 14 4 4-4 4M17 22h8"/>`,
  // document → prompt
  `<path d="M9 4h13l6 6v22H9z"/><path d="M22 4v6h6M13 17h11M13 22h11M13 27h7"/>`,
  // chip
  `<rect x="10" y="10" width="16" height="16" rx="2"/><path d="M14 4v6M22 4v6M14 26v6M22 26v6M4 14h6M4 22h6M26 14h6M26 22h6"/>`,
  // pen
  `<path d="M6 30l3-9 15-15 6 6-15 15z"/><path d="M20 10l6 6M6 30l9-3"/>`,
  // shield check
  `<path d="M18 4 6 9v8c0 7 5 12 12 15 7-3 12-8 12-15V9z"/><path d="m12 18 4 4 8-8"/>`,
];

function renderClaude() {
  document.querySelector("[data-claude-intro]").textContent = claude.intro;

  const flow = document.querySelector("[data-workflow]");
  flow.innerHTML =
    claude.workflow
      .map(
        (s, i) =>
          `<li class="flow-step" style="--i:${i}"><span class="flow-step__node">${String(i + 1).padStart(2, "0")}</span><h3 class="flow-step__name">${esc(s.step)}</h3><p class="flow-step__body">${esc(s.body)}</p></li>`
      )
      .join("") + `<li class="workflow__packet" aria-hidden="true"></li>`;

  // The packet's travel distance depends on layout, so measure it.
  const measure = () => {
    const nodes = flow.querySelectorAll(".flow-step__node");
    if (nodes.length < 2) return;
    const a = nodes[0].getBoundingClientRect();
    const b = nodes[nodes.length - 1].getBoundingClientRect();
    const horizontal = Math.abs(b.top - a.top) < 4;
    flow.style.setProperty("--travel", `${horizontal ? b.left - a.left : b.top - a.top}px`);
  };
  measure();
  new ResizeObserver(measure).observe(flow);

  document.querySelector("[data-specialties]").innerHTML = claude.specialties
    .map(
      (s, i) => `
      <li data-reveal>
        <article class="card specialty${i === claude.specialties.length - 1 ? " specialty--emphasis" : ""}">
          <svg class="specialty__icon" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SPECIALTY_ICONS[i % SPECIALTY_ICONS.length]}</svg>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.body)}</p>
        </article>
      </li>`
    )
    .join("");
}

/* ---------- Skills ---------- */

function renderSkills() {
  document.querySelector("[data-skills]").innerHTML = skills
    .map(
      (g, i) => `
      <section class="card skill-group" data-reveal aria-labelledby="skill-${i}">
        <div class="skill-group__head"><h3 id="skill-${i}">${esc(g.group)}</h3><span>${String(g.items.length).padStart(2, "0")}</span></div>
        ${chips(g.items, g.group)}
      </section>`
    )
    .join("");
}

/* ---------- Certifications ---------- */

const CERT_BADGE = `<svg class="cert__badge" viewBox="0 0 52 58" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M26 2 49 15v28L26 56 3 43V15z"/><path d="M26 10 42 19v20L26 48 10 39V19z" stroke-opacity=".45"/><path d="m19 29 5 5 9-10" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function renderCerts() {
  document.querySelector("[data-certs]").innerHTML = certifications
    .map((c) => {
      const missing = isTodo(c.title);
      return `
      <li data-reveal>
        <article class="card cert${missing ? " cert--todo" : ""}">
          ${CERT_BADGE}
          <div class="cert__body">
            <p class="cert__issuer">${c.issuer ? esc(c.issuer) : "Issuer"}${c.issued ? ` · ${esc(c.issued)}` : ""}</p>
            <h3 class="cert__title">${missing ? todo("6th certification") : esc(c.title)}</h3>
            ${c.credential ? external(c.credential, "Verify credential") : todo("credential link")}
          </div>
        </article>
      </li>`;
    })
    .join("");
}

/* ---------- Timeline ---------- */

function renderTimeline() {
  const list = document.querySelector("[data-timeline]");
  list.innerHTML = timeline
    .map(
      (t) => `
      <li class="tl-item${t.date && /20(2[7-9]|3)/.test(t.date) ? " tl-item--future" : ""}" data-reveal>
        <span class="tl-item__dot" aria-hidden="true"></span>
        <div>${t.date ? `<p class="tl-item__date">${esc(t.date)}</p>` : ""}<h3>${textOr(t.title)}</h3><p>${textOr(t.body)}</p></div>
      </li>`
    )
    .join("");

  // Fill the track as you scroll through the section.
  const wrap = document.querySelector(".timeline");
  const fill = wrap.querySelector(".timeline__fill");
  let ticking = false;
  const update = () => {
    ticking = false;
    const r = wrap.getBoundingClientRect();
    const line = window.innerHeight * 0.6;
    const progress = Math.min(1, Math.max(0, (line - r.top) / r.height));
    fill.style.setProperty("--progress", progress.toFixed(3));
  };
  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) window.addEventListener("scroll", onScroll, { passive: true });
    else window.removeEventListener("scroll", onScroll);
    update();
  }).observe(wrap);
}

/* ---------- Contact & footer ---------- */

function renderContact() {
  const arrow = `<svg class="contact-link__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>`;
  const rows = [
    ["Email", profile.email && `mailto:${profile.email}`, profile.email, "your email address", false],
    ["GitHub", profile.links.github, profile.links.github?.replace("https://", ""), "GitHub URL", true],
    ["LinkedIn", profile.links.linkedin, "in/miguel-hidalgo", "LinkedIn URL", true],
    ["Résumé", profile.resume, "Download PDF", null, false],
  ];
  document.querySelector("[data-contact]").innerHTML = rows
    .map(([label, href, value, missing, ext]) => {
      if (!href)
        return `<li data-reveal><div class="contact-link"><span class="contact-link__label">${label}</span><span class="contact-link__value">${
          missing ? todo(missing) : `<span class="muted-note">Coming soon</span>`
        }</span></div></li>`;
      const attrs = ext ? ' target="_blank" rel="noopener"' : label === "Résumé" ? " download" : "";
      return `<li data-reveal><a class="contact-link" href="${esc(href)}"${attrs}><span class="contact-link__label">${label}</span><span class="contact-link__value">${esc(value)}${
        ext ? '<span class="sr-only"> (opens in a new tab)</span>' : ""
      }</span>${arrow}</a></li>`;
    })
    .join("");

  document.querySelector("[data-footer-name]").textContent = `© ${new Date().getFullYear()} ${profile.name}`;
}

/* ---------- 3D tilt + image parallax ---------- */

function initTilt() {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduced) return;

  const MAX = 6; // degrees
  document.querySelectorAll("[data-tilt]").forEach((card) => {
    const image = card.querySelector(".media img");
    let raf = 0;
    const reset = () => {
      cancelAnimationFrame(raf);
      card.classList.remove("is-tilting");
      card.style.transform = "";
      image?.style.setProperty("--px", "0px");
      image?.style.setProperty("--py", "0px");
    };
    // Scrolling moves the card out from under the mouse without a pointerleave.
    window.addEventListener("scrollstart", () => card.classList.contains("is-tilting") && reset());
    card.addEventListener("pointermove", (e) => {
      if (isScrolling()) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        card.classList.add("is-tilting");
        card.style.transform = `rotateX(${(-y * MAX).toFixed(2)}deg) rotateY(${(x * MAX).toFixed(2)}deg) translateZ(0)`;
        image?.style.setProperty("--px", `${(-x * 18).toFixed(1)}px`);
        image?.style.setProperty("--py", `${(-y * 12).toFixed(1)}px`);
      });
    });
    card.addEventListener("pointerleave", reset);
  });
}

export function initSections() {
  renderAbout();
  renderProjects();
  renderClaude();
  renderSkills();
  renderCerts();
  renderTimeline();
  renderContact();
  initModal();
  initTilt();
}
