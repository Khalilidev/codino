/* Shared helpers for the offline studio page (classic script: works from file://). */
(function () {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
  const fa = (value) => Number(value || 0).toLocaleString("fa-IR");
  const levels = { easy: "آسان", medium: "متوسط", hard: "سخت", advanced: "پیشرفته", final: "جامع" };
  const THEME_KEY = "ca_theme";

  function readTheme() {
    try {
      const stored = localStorage.getItem(THEME_KEY) || localStorage.getItem("codino_theme");
      if (stored === "dark" || stored === "light") return stored;
    } catch { /* storage unavailable */ }
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === "dark" ? "#090b1a" : "#5b4bff";
    return next;
  }

  function initTheme(button) {
    applyTheme(readTheme());
    if (!button) return;
    const syncLabel = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      button.setAttribute("aria-label", dark ? "استفاده از پوسته روشن" : "استفاده از پوسته تاریک");
      button.title = dark ? "استفاده از پوسته روشن" : "استفاده از پوسته تاریک";
    };
    syncLabel();
    button.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
        localStorage.setItem("codino_theme", next);
      } catch { /* storage unavailable */ }
      syncLabel();
    });
  }

  window.CodinoCommon = { $, $$, esc, fa, levels, readTheme, applyTheme, initTheme };
})();
