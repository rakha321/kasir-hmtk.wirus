import { getProducts, saveProducts } from "./storage.js";

export function listProducts() {
  const products = getProducts();

  return products.map((p) => ({
    ...p,
    stock: typeof p.stock === "number" ? p.stock : 0,
    category: p.category || "Umum",
  }));
}

export function addProduct(name, price, stock = 0, category = "Umum") {
  const products = getProducts();
  const newProduct = {
    id: Date.now().toString(),
    name,
    price: Number(price) || 0,
    stock: Number(stock) || 0,
    category: category || "Umum",
  };
  products.push(newProduct);
  saveProducts(products);
  return newProduct;
}

export function deleteProduct(id) {
  let products = getProducts();
  products = products.filter((p) => p.id !== id);
  saveProducts(products);
}

export function updateProductStock(id, newStock) {
  const products = getProducts();
  const numeric = Math.max(0, Number(newStock) || 0);
  const updated = products.map((p) =>
    p.id === id ? { ...p, stock: numeric } : p
  );
  saveProducts(updated);
}

/**
 * Kurangi stok sesuai item transaksi
 */
export function applyTransactionToStock(items) {
  if (!Array.isArray(items) || items.length === 0) return;
  const products = getProducts();
  const updated = products.map((p) => {
    const item = items.find((it) => it.productId === p.id);
    if (!item) return p;
    const currentStock = typeof p.stock === "number" ? p.stock : 0;
    const newStock = Math.max(0, currentStock - (item.qty || 0));
    return { ...p, stock: newStock };
  });
  saveProducts(updated);
}
