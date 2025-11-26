let toastTimeoutId = null;

/**
 * Toast notification
 */
export function showToast(message, { type = "info", duration = 3500 } = {}) {
  if (!message) return;

  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  container.innerHTML = "";

  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;

  toast.innerHTML = `
    <div class="toast__body">
      <div class="toast__title">${getTitleByType(type)}</div>
      <div class="toast__message">${message}</div>
    </div>
    <button class="toast__close" aria-label="Tutup notifikasi">&times;</button>
  `;

  container.appendChild(toast);

  const closeBtn = toast.querySelector(".toast__close");
  closeBtn.addEventListener("click", () => {
    hideToast(toast);
  });

  if (toastTimeoutId) {
    clearTimeout(toastTimeoutId);
  }
  toastTimeoutId = setTimeout(() => {
    hideToast(toast);
  }, duration);
}

function hideToast(toastEl) {
  if (!toastEl) return;
  toastEl.classList.add("toast--hide");

  setTimeout(() => {
    if (toastEl.parentElement) {
      toastEl.parentElement.removeChild(toastEl);
    }
  }, 220);
}

function getTitleByType(type) {
  switch (type) {
    case "success":
      return "Berhasil";
    case "error":
      return "Terjadi Kesalahan";
    case "warning":
      return "Perhatian";
    default:
      return "Info";
  }
}

/**
 * Custom confirm dialog (overlay) – ganti native confirm()
 */
export function showConfirm(
  message,
  {
    title = "Konfirmasi",
    type = "warning",
    confirmText = "OK",
    cancelText = "Batal",
    onConfirm,
    onCancel,
  } = {}
) {
  const overlay = document.createElement("div");
  overlay.className = "confirm-overlay";

  const dialog = document.createElement("div");
  dialog.className = `confirm-dialog confirm-dialog--${type}`;
  dialog.innerHTML = `
    <div class="confirm-dialog__header">${title}</div>
    <div class="confirm-dialog__body">${message}</div>
    <div class="confirm-dialog__actions">
      <button class="btn-ghost confirm-cancel">${cancelText}</button>
      <button class="btn-primary confirm-ok">${confirmText}</button>
    </div>
  `;

  overlay.appendChild(dialog);
  document.body.appendChild(overlay);

  function cleanup() {
    if (overlay.parentElement) {
      overlay.parentElement.removeChild(overlay);
    }
  }

  // Klik area gelap = batal
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      cleanup();
      if (onCancel) onCancel();
    }
  });

  dialog.querySelector(".confirm-cancel").addEventListener("click", () => {
    cleanup();
    if (onCancel) onCancel();
  });

  dialog.querySelector(".confirm-ok").addEventListener("click", () => {
    cleanup();
    if (onConfirm) onConfirm();
  });
}
