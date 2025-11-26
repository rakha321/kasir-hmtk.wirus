// js/theme.js

const THEME_KEY = "ak_theme";

export function getSavedTheme() {
  return localStorage.getItem(THEME_KEY);
}

export function applyTheme(theme) {
  const html = document.documentElement;
  if (theme !== "light" && theme !== "dark") {
    theme = "dark";
  }
  html.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
}

export function initThemeToggle(toggleElement) {
  const saved = getSavedTheme() || "dark";
  applyTheme(saved);

  if (toggleElement) {
    toggleElement.checked = saved === "light";

    toggleElement.addEventListener("change", (e) => {
      const newTheme = e.target.checked ? "light" : "dark";
      applyTheme(newTheme);
    });
  }
}
