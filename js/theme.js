// Light / dark toggle. The saved choice is applied before paint by the inline script in <head>.
export function initTheme() {
  const root = document.documentElement;
  const btn = document.getElementById("theme-toggle");
  const meta = document.querySelector('meta[name="theme-color"]');

  const sync = () => {
    const dark = root.dataset.theme !== "light";
    btn?.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    meta?.setAttribute("content", dark ? "#0b0f14" : "#f4f2ec");
  };

  btn?.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try {
      localStorage.setItem("theme", root.dataset.theme);
    } catch {
      /* private mode: the choice just won't persist */
    }
    sync();
    document.dispatchEvent(new CustomEvent("themechange"));
  });

  sync();
}
