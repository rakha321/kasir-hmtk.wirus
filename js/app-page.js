import { requireAuth, logout } from "./auth.js";
import { initThemeToggle } from "./theme.js";
import {
  listProducts,
  addProduct,
  deleteProduct,
  updateProductStock,
  applyTransactionToStock,
} from "./products.js";
import { listTransactions, addTransaction } from "./transactions.js";
import { exportTransactionsToCsv } from "./export.js";
import { showToast, showConfirm } from "./toast.js";

const currentUser = requireAuth();

document.addEventListener("DOMContentLoaded", () => {
  const isAdmin = currentUser && currentUser.role === "admin";

  const themeToggle = document.getElementById("themeToggle");
  initThemeToggle(themeToggle);

  const welcomeText = document.getElementById("welcomeText");
  if (welcomeText && currentUser) {
    welcomeText.textContent = `Selamat datang, ${currentUser.name} (${currentUser.role})`;
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => logout());
  }

  const navItems = document.querySelectorAll(".nav-item");
  const panels = document.querySelectorAll(".tab-panel");

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.target;

      navItems.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      panels.forEach((p) => {
        p.classList.toggle("active", p.id === targetId);
      });
    });
  });

  function formatRupiah(num) {
    return "Rp " + (num || 0).toLocaleString("id-ID");
  }

  const statTodayTotalEl = document.getElementById("statTodayTotal");
  const statTodayCountEl = document.getElementById("statTodayCount");
  const statTotalRevenueEl = document.getElementById("statTotalRevenue");
  const statBestProductEl = document.getElementById("statBestProduct");

  function renderDashboard() {
    const transactions = listTransactions();
    const products = listProducts();
    const todayStr = new Date().toISOString().slice(0, 10);

    let todayTotal = 0;
    let todayCount = 0;
    let totalRevenue = 0;

    const qtyByProductId = new Map();

    transactions.forEach((t) => {
      const tTotal = t.total || 0;
      totalRevenue += tTotal;

      if (t.date === todayStr) {
        todayTotal += tTotal;
        todayCount++;
      }

      (t.items || []).forEach((item) => {
        const key = item.productId || item.name;
        const prev = qtyByProductId.get(key) || 0;
        qtyByProductId.set(key, prev + (item.qty || 0));
      });
    });

    let bestLabel = "-";
    if (qtyByProductId.size > 0) {
      let bestKey = null;
      let bestQty = -1;
      qtyByProductId.forEach((qty, key) => {
        if (qty > bestQty) {
          bestQty = qty;
          bestKey = key;
        }
      });
      const prod = products.find((p) => p.id === bestKey);
      bestLabel = prod
        ? `${prod.name} (${bestQty}x)`
        : `${bestKey} (${bestQty}x)`;
    }

    if (statTodayTotalEl) {
      statTodayTotalEl.textContent = formatRupiah(todayTotal);
    }
    if (statTodayCountEl) {
      statTodayCountEl.textContent = `${todayCount} transaksi`;
    }
    if (statTotalRevenueEl) {
      statTotalRevenueEl.textContent = formatRupiah(totalRevenue);
    }
    if (statBestProductEl) {
      statBestProductEl.textContent = bestLabel;
    }
  }

  const productForm = document.getElementById("productForm");
  const productTableBody = document.getElementById("productTableBody");
  const productSelect = document.getElementById("productSelect");
  const productFormCard = document.getElementById("productFormCard");
  const productFormTitle = document.getElementById("productFormTitle");

  function renderProducts() {
    const products = listProducts();

    if (productTableBody) {
      productTableBody.innerHTML = "";

      if (products.length === 0) {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td colspan="5" style="text-align:center; font-size:0.85rem; color:var(--muted);">
            Belum ada produk. Tambahkan produk baru (admin).
          </td>
        `;
        productTableBody.appendChild(tr);
      } else {
        products.forEach((p) => {
          const actionsHtml = isAdmin
            ? `
              <button class="btn-ghost small btn-update-stock" data-id="${p.id}">
                Update Stok
              </button>
              <button class="btn-ghost small btn-delete-product" data-id="${p.id}">
                Hapus
              </button>
            `
            : "";

          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${formatRupiah(p.price)}</td>
            <td>${p.stock ?? 0}</td>
            <td style="text-align:right; white-space: nowrap;">
              ${actionsHtml}
            </td>
          `;
          productTableBody.appendChild(tr);
        });
      }
    }

    if (productSelect) {
      const ready = products.filter((p) => (p.stock ?? 0) > 0);
      productSelect.innerHTML = "";

      if (ready.length === 0) {
        const opt = document.createElement("option");
        opt.textContent = "Belum ada produk / stok habis";
        productSelect.appendChild(opt);
        productSelect.disabled = true;
      } else {
        productSelect.disabled = false;
        ready.forEach((p) => {
          const opt = document.createElement("option");
          opt.value = p.id;
          opt.textContent = `${p.name} - ${p.category} (${formatRupiah(
            p.price
          )} • stok: ${p.stock})`;
          productSelect.appendChild(opt);
        });
      }
    }
  }

  if (!isAdmin) {
    if (productFormCard) {
      productFormCard.innerHTML = `
        <h2>Produk</h2>
        <p class="subtitle">
          Manajemen produk hanya dapat dilakukan oleh <strong>Admin</strong>.
        </p>
      `;
    } else if (productForm) {
      if (productFormTitle) {
        productFormTitle.textContent = "Tambah Produk (khusus admin)";
      }
      productForm
        .querySelectorAll("input, select, button")
        .forEach((el) => (el.disabled = true));
    }
  }

  if (isAdmin && productForm && productTableBody) {
    productForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("productName").value.trim();
      const price = Number(document.getElementById("productPrice").value);
      const stock = Number(document.getElementById("productStock").value);
      const category =
        document.getElementById("productCategory").value || "Umum";

      if (!name)
        return showToast("Nama produk tidak boleh kosong.", { type: "error" });
      if (Number.isNaN(price) || price <= 0)
        return showToast("Harga tidak valid.", { type: "error" });
      if (Number.isNaN(stock) || stock < 0)
        return showToast("Stok awal tidak valid.", { type: "error" });

      addProduct(name, price, stock, category);

      showToast("Produk berhasil ditambahkan.", { type: "success" });

      productForm.reset();
      renderProducts();
      renderDashboard();
    });

    productTableBody.addEventListener("click", (e) => {
      const deleteBtn = e.target.closest(".btn-delete-product");
      const updateBtn = e.target.closest(".btn-update-stock");

      if (deleteBtn) {
        const id = deleteBtn.dataset.id;
        const product = listProducts().find((p) => p.id === id);

        showConfirm(
          `Yakin ingin menghapus produk '${product?.name ?? "ini"}'?`,
          {
            title: "Hapus Produk",
            type: "warning",
            confirmText: "Hapus",
            cancelText: "Batal",
            onConfirm() {
              deleteProduct(id);
              showToast("Produk berhasil dihapus.", { type: "success" });
              renderProducts();
              renderDashboard();
            },
          }
        );

        return;
      }

      if (updateBtn) {
        const id = updateBtn.dataset.id;
        const product = listProducts().find((p) => p.id === id);
        if (!product) return;

        const newStock = prompt(
          `Masukkan stok baru untuk '${product.name}':`,
          product.stock
        );
        if (newStock === null) return;
        if (Number.isNaN(Number(newStock)) || Number(newStock) < 0)
          return showToast("Stok harus angka ≥ 0.", { type: "error" });

        updateProductStock(id, Number(newStock));
        showToast("Stok berhasil diperbarui.", { type: "success" });
        renderProducts();
      }
    });
  }

  const transactionForm = document.getElementById("transactionForm");
  const cartTableBody = document.getElementById("cartTableBody");
  const cartTotalEl = document.getElementById("cartTotal");
  const saveTransactionBtn = document.getElementById("saveTransactionBtn");
  const clearCartBtn = document.getElementById("clearCartBtn");

  let cartItems = [];

  function updateSaveButtonState() {
    if (saveTransactionBtn) {
      saveTransactionBtn.disabled = cartItems.length === 0;
    }
  }

  function renderCart() {
    if (!cartTableBody || !cartTotalEl) return;

    cartTableBody.innerHTML = "";
    let total = 0;

    if (cartItems.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td colspan="5" style="text-align:center; font-size:0.85rem; color:var(--muted);">
          Keranjang masih kosong.
        </td>
      `;
      cartTableBody.appendChild(tr);
    } else {
      cartItems.forEach((item, index) => {
        const subtotal = item.price * item.qty;
        total += subtotal;

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${item.name}</td>
          <td>${item.qty}</td>
          <td>${formatRupiah(item.price)}</td>
          <td>${formatRupiah(subtotal)}</td>
          <td style="text-align:right;">
            <button class="btn-ghost small btn-remove" data-index="${index}">
              X
            </button>
          </td>
        `;
        cartTableBody.appendChild(tr);
      });
    }

    cartTotalEl.textContent = formatRupiah(total);
    updateSaveButtonState();
  }

  if (transactionForm && productSelect) {
    transactionForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const productId = productSelect.value;
      const qty = Number(document.getElementById("quantity").value);

      const products = listProducts();
      const product = products.find((p) => p.id === productId);

      if (!product) return showToast("Produk tidak valid.", { type: "error" });
      if (Number.isNaN(qty) || qty <= 0)
        return showToast("Qty tidak valid.", { type: "error" });

      const currentStock = product.stock ?? 0;
      const existingQty = cartItems
        .filter((c) => c.productId === product.id)
        .reduce((s, x) => s + x.qty, 0);

      if (existingQty + qty > currentStock) {
        return showToast(
          `Stok tidak cukup. Stok tersedia: ${currentStock}, diminta total: ${
            existingQty + qty
          }.`,
          { type: "error" }
        );
      }

      cartItems.push({
        productId,
        name: product.name,
        price: product.price,
        qty,
        category: product.category,
      });

      renderCart();
      transactionForm.reset();
      const qtyInput = document.getElementById("quantity");
      if (qtyInput) qtyInput.value = 1;
    });
  }

  if (cartTableBody) {
    cartTableBody.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-remove");
      if (!btn) return;
      const index = Number(btn.dataset.index);
      cartItems.splice(index, 1);
      renderCart();
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", () => {
      cartItems = [];
      renderCart();
      showToast("Keranjang direset.", { type: "info" });
    });
  }

  if (saveTransactionBtn) {
    saveTransactionBtn.addEventListener("click", () => {
      if (cartItems.length === 0)
        return showToast("Keranjang masih kosong.", { type: "warning" });

      const now = new Date();
      const total = cartItems.reduce((s, x) => s + x.price * x.qty, 0);

      const transaction = {
        id: now.getTime().toString(),
        date: now.toISOString().slice(0, 10),
        time: now.toTimeString().slice(0, 8),
        cashierName: currentUser.name,
        cashierUsername: currentUser.username,
        items: cartItems.map((c) => ({
          productId: c.productId,
          name: c.name,
          price: c.price,
          qty: c.qty,
          category: c.category,
        })),
        total,
      };

      addTransaction(transaction);
      applyTransactionToStock(transaction.items);

      cartItems = [];
      renderCart();
      renderProducts();
      renderReport();
      renderDashboard();

      showToast("Transaksi berhasil disimpan.", { type: "success" });
    });
  }

  const reportTableBody = document.getElementById("reportTableBody");
  const exportBtn = document.getElementById("exportBtn");
  const filterDateInput = document.getElementById("filterDate");
  const clearFilterBtn = document.getElementById("clearFilterBtn");

  function renderReport() {
    if (!reportTableBody) return;

    const all = listTransactions();
    const filter = filterDateInput ? filterDateInput.value || null : null;

    const filtered = filter ? all.filter((t) => t.date === filter) : all;

    reportTableBody.innerHTML = "";

    if (filtered.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td colspan="4" style="text-align:center; font-size:0.85rem; color:var(--muted);">
          Belum ada transaksi.
        </td>
      `;
      reportTableBody.appendChild(tr);
      return;
    }

    filtered
      .slice()
      .reverse()
      .forEach((t) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${t.date}</td>
          <td>${t.cashierName}</td>
          <td>${t.items.length}</td>
          <td>${formatRupiah(t.total)}</td>
        `;
        reportTableBody.appendChild(tr);
      });
  }

  if (isAdmin && exportBtn) {
    exportBtn.addEventListener("click", () => {
      const all = listTransactions();
      const filter = filterDateInput ? filterDateInput.value || null : null;
      const result = filter ? all.filter((t) => t.date === filter) : all;

      if (result.length === 0)
        return showToast("Tidak ada data untuk diexport.", {
          type: "warning",
        });

      exportTransactionsToCsv(result);
      showToast("Berhasil mengekspor laporan.", { type: "success" });
    });
  } else if (exportBtn) {
    exportBtn.style.display = "none";
  }

  if (filterDateInput) {
    filterDateInput.addEventListener("change", renderReport);
  }

  if (clearFilterBtn) {
    clearFilterBtn.addEventListener("click", () => {
      if (filterDateInput) filterDateInput.value = "";
      renderReport();
    });
  }

  renderProducts();
  renderCart();
  renderReport();
  renderDashboard();
});
