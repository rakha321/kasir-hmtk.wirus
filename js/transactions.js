import { getTransactions, saveTransactions } from "./storage.js";

export function listTransactions() {
  return getTransactions();
}

export function addTransaction(transaction) {
  const transactions = getTransactions();
  transactions.push(transaction);
  saveTransactions(transactions);
}
