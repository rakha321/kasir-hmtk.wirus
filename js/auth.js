// js/auth.js

const STORAGE_KEY = "ak_currentUser";

/**
 * Demo user list (multi user).
 * Untuk real app sebaiknya di-backend.
 */
const USERS = [
  {
    username: "admin",
    password: "admin123",
    name: "Administrator",
    role: "admin",
  },
  { username: "kasir", password: "kasir123", name: "Kasir 1", role: "cashier" },
];

export function login(username, password) {
  const user = USERS.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return { success: false, message: "Username atau password salah." };
  }

  const { password: _p, ...userSafe } = user;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(userSafe));

  return { success: true, user: userSafe };
}

export function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function logout() {
  localStorage.removeItem(STORAGE_KEY);
  window.location.href = "index.html";
}

export function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "index.html";
  }
  return user;
}
