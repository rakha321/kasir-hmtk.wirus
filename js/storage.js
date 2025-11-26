const PRODUCTS_KEY = "ak_products";
const TRANSACTIONS_KEY = "ak_transactions";

function safeParse(raw, defaultValue) {
  if (!raw) return defaultValue;
  try {
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

export function getProducts() {
  return safeParse(localStorage.getItem(PRODUCTS_KEY), []);
}

export function saveProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function getTransactions() {
  return safeParse(localStorage.getItem(TRANSACTIONS_KEY), []);
}

export function saveTransactions(transactions) {
  localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
}
