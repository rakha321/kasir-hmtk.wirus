import { showToast } from "./toast.js";

/**
 * Export transaksi ke CSV (bisa dibuka dengan Excel).
 * @param {Array} transactions
 */
export function exportTransactionsToCsv(transactions) {
  if (!transactions || transactions.length === 0) {
    showToast("Belum ada transaksi untuk diexport.", { type: "warning" });
    return;
  }

  const headers = ["Tanggal", "Waktu", "Kasir", "Jumlah Item", "Total"];
  const rows = transactions.map((t) => [
    t.date,
    t.time,
    t.cashierName,
    t.items.length,
    t.total,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) =>
      row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")
    )
    .join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `Laporan_Transaksi_AppKasir_${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
