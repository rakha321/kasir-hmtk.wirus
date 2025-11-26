import { login, getCurrentUser } from "./auth.js";
import { applyTheme, getSavedTheme } from "./theme.js";

// Terapkan tema yang tersimpan juga di halaman login
const savedTheme = getSavedTheme() || "dark";
applyTheme(savedTheme);

const user = getCurrentUser();
if (user) {
  window.location.href = "app.html";
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const errorEl = document.getElementById("loginError");

  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (errorEl) errorEl.textContent = "";

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const result = login(username, password);

    if (!result.success) {
      if (errorEl) errorEl.textContent = result.message;
      return;
    }

    window.location.href = "app.html";
  });
});
