import { Expense, Category } from "../types/expense";
import { format } from "date-fns";
import { CATEGORY_COLORS, formatCurrency } from "./calculations";

export type ExportFormat = "csv" | "json" | "pdf";

export interface ExportOptions {
  format: ExportFormat;
  filename: string;
  dateFrom: string;
  dateTo: string;
  categories: Category[];
}

export function applyExportFilters(
  expenses: Expense[],
  opts: Pick<ExportOptions, "dateFrom" | "dateTo" | "categories">
): Expense[] {
  return expenses.filter((e) => {
    if (opts.dateFrom && e.date < opts.dateFrom) return false;
    if (opts.dateTo && e.date > opts.dateTo) return false;
    if (opts.categories.length > 0 && !opts.categories.includes(e.category))
      return false;
    return true;
  });
}

function safeFilename(name: string, ext: string): string {
  return `${name.replace(/[^a-zA-Z0-9_-]/g, "_") || "expenses"}.${ext}`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

// ── CSV ──────────────────────────────────────────────────────────────────────

export function exportCSV(expenses: Expense[], filename: string): void {
  const headers = ["Date", "Category", "Amount", "Description"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  downloadBlob(
    new Blob([csv], { type: "text/csv;charset=utf-8;" }),
    safeFilename(filename, "csv")
  );
}

// ── JSON ─────────────────────────────────────────────────────────────────────

export function exportJSON(expenses: Expense[], filename: string): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    totalRecords: expenses.length,
    totalAmount: expenses.reduce((s, e) => s + e.amount, 0),
    expenses: expenses.map((e) => ({
      id: e.id,
      date: e.date,
      category: e.category,
      amount: e.amount,
      description: e.description,
    })),
  };
  downloadBlob(
    new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
    safeFilename(filename, "json")
  );
}

// ── PDF (print-ready HTML window) ────────────────────────────────────────────

export function exportPDF(expenses: Expense[], filename: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const byCategory: Record<string, number> = {};
  expenses.forEach((e) => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  });

  const categoryRows = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .map(
      ([cat, amt]) =>
        `<tr>
          <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;">
            <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${
              CATEGORY_COLORS[cat as Category] ?? "#999"
            };margin-right:6px;vertical-align:middle;"></span>${cat}
          </td>
          <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600;">
            ${formatCurrency(amt)}
          </td>
          <td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;text-align:right;color:#6b7280;">
            ${total > 0 ? ((amt / total) * 100).toFixed(1) : 0}%
          </td>
        </tr>`
    )
    .join("");

  const expenseRows = expenses
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(
      (e) =>
        `<tr>
          <td style="padding:7px 12px;border-bottom:1px solid #f7f7f7;color:#6b7280;">${e.date}</td>
          <td style="padding:7px 12px;border-bottom:1px solid #f7f7f7;">
            <span style="display:inline-block;padding:2px 10px;border-radius:20px;font-size:11px;font-weight:600;background:${
              CATEGORY_COLORS[e.category]
            }22;color:${CATEGORY_COLORS[e.category]};">${e.category}</span>
          </td>
          <td style="padding:7px 12px;border-bottom:1px solid #f7f7f7;font-weight:600;text-align:right;">${formatCurrency(
            e.amount
          )}</td>
          <td style="padding:7px 12px;border-bottom:1px solid #f7f7f7;color:#374151;">${
            e.description
          }</td>
        </tr>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>${filename}</title>
  <style>
    @page { margin: 24mm 20mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #111827; font-size: 13px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; padding-bottom: 16px; border-bottom: 2px solid #6366f1; }
    .logo { font-size: 20px; font-weight: 800; color: #6366f1; letter-spacing: -0.5px; }
    .meta { text-align: right; color: #6b7280; font-size: 11px; line-height: 1.6; }
    .section { margin-bottom: 24px; }
    .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #9ca3af; margin-bottom: 10px; }
    .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 24px; }
    .summary-card { background: #f9fafb; border-radius: 10px; padding: 12px 16px; border: 1px solid #e5e7eb; }
    .summary-card .label { font-size: 11px; color: #9ca3af; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .summary-card .value { font-size: 18px; font-weight: 800; color: #111827; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; }
    th { text-align: left; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #9ca3af; padding: 8px 12px; border-bottom: 2px solid #e5e7eb; }
    th:last-child, td:last-child { text-align: right; }
    .footer { margin-top: 32px; padding-top: 12px; border-top: 1px solid #e5e7eb; display: flex; justify-content: space-between; color: #9ca3af; font-size: 11px; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="logo">ExpenseTrack</div>
      <div style="color:#6b7280;font-size:12px;margin-top:4px;">Expense Report</div>
    </div>
    <div class="meta">
      <div>${filename}</div>
      <div>Generated ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}</div>
    </div>
  </div>

  <div class="summary-grid">
    <div class="summary-card">
      <div class="label">Total Expenses</div>
      <div class="value">${formatCurrency(total)}</div>
    </div>
    <div class="summary-card">
      <div class="label">Transactions</div>
      <div class="value">${expenses.length}</div>
    </div>
    <div class="summary-card">
      <div class="label">Avg. per Transaction</div>
      <div class="value">${expenses.length > 0 ? formatCurrency(total / expenses.length) : "$0.00"}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">Spending by Category</div>
    <table>
      <thead><tr><th>Category</th><th style="text-align:right">Amount</th><th style="text-align:right">% of Total</th></tr></thead>
      <tbody>${categoryRows}</tbody>
    </table>
  </div>

  <div class="section">
    <div class="section-title">All Transactions</div>
    <table>
      <thead><tr><th>Date</th><th>Category</th><th style="text-align:right">Amount</th><th>Description</th></tr></thead>
      <tbody>${expenseRows}</tbody>
      <tfoot>
        <tr style="background:#f9fafb;">
          <td colspan="2" style="padding:10px 12px;font-weight:700;font-size:12px;">Total</td>
          <td style="padding:10px 12px;font-weight:800;font-size:14px;text-align:right;color:#6366f1;">${formatCurrency(total)}</td>
          <td></td>
        </tr>
      </tfoot>
    </table>
  </div>

  <div class="footer">
    <span>ExpenseTrack — Personal Finance</span>
    <span>${expenses.length} records exported</span>
  </div>

  <script>window.onload = () => { window.print(); }</script>
</body>
</html>`;

  const win = window.open("", "_blank");
  if (win) {
    win.document.write(html);
    win.document.close();
  }
}

// ── Dispatcher ───────────────────────────────────────────────────────────────

export async function runExport(
  expenses: Expense[],
  opts: ExportOptions,
  onProgress: (pct: number) => void
): Promise<void> {
  // Simulate staged progress for UX
  onProgress(20);
  await new Promise((r) => setTimeout(r, 200));
  onProgress(60);
  await new Promise((r) => setTimeout(r, 300));

  const filtered = applyExportFilters(expenses, opts);
  onProgress(90);
  await new Promise((r) => setTimeout(r, 150));

  if (opts.format === "csv") exportCSV(filtered, opts.filename);
  else if (opts.format === "json") exportJSON(filtered, opts.filename);
  else exportPDF(filtered, opts.filename);

  onProgress(100);
}
