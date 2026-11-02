// Sticky nav: scrolled state, mobile menu, and the sliding active-section indicator.
export function initNav() {
  const nav = document.getElementById("nav");
  const menuBtn = document.getElementById("menu-btn");
  const menu = document.getElementById("mobile-menu");
  const indicator = nav.querySelector(".nav__indicator");
  const desktopLinks = [...nav.querySelectorAll(".nav__link")];
  const allLinks = [...desktopLinks, ...menu.querySelectorAll("a")];

  // Scrolled state (sentinel at the top of the page; no scroll listener needed)
  const sentinel = document.createElement("div");
  sentinel.style.cssText = "position:absolute;top:0;height:8px;width:1px;pointer-events:none";
  document.body.prepend(sentinel);
  new IntersectionObserver(([e]) => nav.classList.toggle("is-scrolled", !e.isIntersecting)).observe(sentinel);

  // Mobile menu
  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.style.overflow = open ? "hidden" : "";
  };
  menuBtn.addEventListener("click", () => setOpen(menu.hidden));
  menu.addEventListener("click", (e) => e.target.closest("a") && setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      setOpen(false);
      menuBtn.focus();
    }
  });
  window.matchMedia("(min-width: 960px)").addEventListener("change", (e) => e.matches && setOpen(false));

  // Active section
  const moveIndicator = (link) => {
    // No active link, or the desktop links are hidden (mobile layout).
    if (!link || !link.offsetWidth) {
      indicator.style.opacity = "0";
      return;
    }
    indicator.style.opacity = "1";
    // The bar is 100px wide in CSS; scale it to the link width so the slide stays on the GPU.
    const width = link.offsetWidth - 24;
    indicator.style.transform = `translateX(${link.offsetLeft + 12}px) scaleX(${width / 100})`;
  };

  let activeId = null;
  const setActive = (id) => {
    if (id === activeId) return;
    activeId = id;
    allLinks.forEach((a) => {
      if (a.getAttribute("href") === `#${id}`) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    moveIndicator(desktopLinks.find((a) => a.getAttribute("href") === `#${id}`));
  };

  // A section is "active" when it crosses a line ~35% down the viewport.
  const sections = desktopLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const hero = document.getElementById("top");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) setActive(e.target === hero ? null : e.target.id);
      });
    },
    { rootMargin: "-35% 0px -64% 0px" }
  );
  [hero, ...sections].forEach((s) => io.observe(s));

  window.addEventListener("resize", () => moveIndicator(desktopLinks.find((a) => a.hasAttribute("aria-current"))));
}
