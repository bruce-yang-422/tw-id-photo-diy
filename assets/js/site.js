"use strict";

// Shared by every page: the light/dark theme toggle and, on content pages,
// the Chinese/English switch. Each page's <head> applies saved choices
// before first paint; this script keeps them in sync afterwards.

const THEME_KEY = "tw-id-photo-theme";
const LANGUAGE_KEY = "tw-id-photo-language";

(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const darkQuery = matchMedia("(prefers-color-scheme: dark)");
  const themeColors = { light: "#f6f8fa", dark: "#0d1117" };

  const currentTheme = () => root.dataset.theme || (darkQuery.matches ? "dark" : "light");

  function syncTheme() {
    const theme = currentTheme();
    themeToggle?.setAttribute("aria-pressed", theme === "dark");
    if (root.dataset.theme) {
      document.querySelectorAll('meta[name="theme-color"]').forEach(meta => { meta.content = themeColors[theme]; });
    }
    // The crop editor redraws its canvas mask when the theme changes.
    document.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
  }

  themeToggle?.addEventListener("click", () => {
    root.dataset.theme = currentTheme() === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, root.dataset.theme); } catch { /* Storage can be disabled. */ }
    syncTheme();
  });
  darkQuery.addEventListener("change", syncTheme);
  syncTheme();

  // Content pages are bilingual: <html data-page-lang="zh|en"> shows the matching blocks.
  const switcher = document.getElementById("page-lang");
  if (!switcher) return;

  function applyPageLanguage(lang) {
    root.dataset.pageLang = lang;
    root.lang = lang === "zh" ? "zh-Hant-TW" : "en";
    document.title = root.dataset[lang === "zh" ? "titleZh" : "titleEn"] || document.title;
    const description = document.querySelector('meta[name="description"]');
    const text = root.dataset[lang === "zh" ? "descriptionZh" : "descriptionEn"];
    if (description && text) description.content = text;
    for (const button of switcher.querySelectorAll("button[data-page-lang]")) {
      button.setAttribute("aria-pressed", button.dataset.pageLang === lang);
    }
    themeToggle?.setAttribute("aria-label", lang === "zh" ? "深色模式" : "Dark mode");
  }

  for (const button of switcher.querySelectorAll("button[data-page-lang]")) {
    button.addEventListener("click", () => {
      const lang = button.dataset.pageLang;
      // Share the choice with the tool, which uses the same storage key.
      try { localStorage.setItem(LANGUAGE_KEY, lang === "zh" ? "zh-Hant" : "en"); } catch { /* Storage can be disabled. */ }
      applyPageLanguage(lang);
    });
  }
  applyPageLanguage(root.dataset.pageLang === "en" ? "en" : "zh");
})();
