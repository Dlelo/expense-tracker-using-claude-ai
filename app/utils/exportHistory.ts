import { Expense } from "../types/expense";
import { format, startOfMonth, endOfMonth, startOfYear } from "date-fns";

const HISTORY_KEY = "export_hub_history";
const SCHEDULE_KEY = "export_hub_schedule";
const SNAPSHOTS_KEY = "export_hub_snapshots";

// ── Types ─────────────────────────────────────────────────────────────────────

export type DestinationId =
  | "download"
  | "email"
  | "google-sheets"
  | "notion"
  | "dropbox"
  | "onedrive";

export type ExportFormat = "csv" | "json" | "pdf";
export type ScheduleFrequency = "daily" | "weekly" | "monthly";

export interface ExportRecord {
  id: string;
  timestamp: string;
  templateId: string;
  templateName: string;
  destination: DestinationId;
  format: ExportFormat;
  recordCount: number;
  status: "success" | "sending" | "failed";
  fileSize: string;
  recipient?: string;
}

export interface ScheduleConfig {
  enabled: boolean;
  frequency: ScheduleFrequency;
  dayOfWeek: number; // 0-6
  dayOfMonth: number; // 1-28
  hour: number;
  format: ExportFormat;
  destination: DestinationId;
  templateId: string;
  recipientEmail: string;
  nextRun: string;
}

export interface ShareSnapshot {
  id: string;
  createdAt: string;
  expiresAt: string;
  recordCount: number;
  label: string;
  url: string;
  views: number;
}

// ── History ───────────────────────────────────────────────────────────────────

export function loadHistory(): ExportRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addHistoryRecord(record: ExportRecord): void {
  if (typeof window === "undefined") return;
  const history = loadHistory();
  const updated = [record, ...history].slice(0, 50); // keep last 50
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(HISTORY_KEY);
}

// ── Schedule ──────────────────────────────────────────────────────────────────

const DEFAULT_SCHEDULE: ScheduleConfig = {
  enabled: false,
  frequency: "weekly",
  dayOfWeek: 1,
  dayOfMonth: 1,
  hour: 9,
  format: "csv",
  destination: "email",
  templateId: "full-backup",
  recipientEmail: "",
  nextRun: "",
};

export function loadSchedule(): ScheduleConfig {
  if (typeof window === "undefined") return DEFAULT_SCHEDULE;
  try {
    const raw = localStorage.getItem(SCHEDULE_KEY);
    return raw ? { ...DEFAULT_SCHEDULE, ...JSON.parse(raw) } : DEFAULT_SCHEDULE;
  } catch {
    return DEFAULT_SCHEDULE;
  }
}

export function saveSchedule(config: ScheduleConfig): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(config));
}

// ── Snapshots ─────────────────────────────────────────────────────────────────

export function loadSnapshots(): ShareSnapshot[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SNAPSHOTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveSnapshots(snapshots: ShareSnapshot[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snapshots));
}

// ── Template Data Transformers ────────────────────────────────────────────────

export function applyTemplateFilter(
  expenses: Expense[],
  templateId: string
): Expense[] {
  const now = new Date();
  switch (templateId) {
    case "tax-report":
      return expenses.filter(
        (e) =>
          e.date >= format(startOfYear(now), "yyyy-MM-dd") &&
          e.date <= format(now, "yyyy-MM-dd")
      );
    case "monthly-summary":
      return expenses.filter(
        (e) =>
          e.date >= format(startOfMonth(now), "yyyy-MM-dd") &&
          e.date <= format(endOfMonth(now), "yyyy-MM-dd")
      );
    case "category-analysis":
    case "full-backup":
      return expenses;
    case "budget-review": {
      const threeMonthsAgo = new Date(now);
      threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
      return expenses.filter(
        (e) => e.date >= format(threeMonthsAgo, "yyyy-MM-dd")
      );
    }
    default:
      return expenses;
  }
}

// ── Export Generators ─────────────────────────────────────────────────────────

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function generateCSV(expenses: Expense[], filename: string) {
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
    `${filename}.csv`
  );
}

export function generateJSON(expenses: Expense[], filename: string) {
  const payload = {
    exportedAt: new Date().toISOString(),
    source: "ExpenseTrack",
    totalRecords: expenses.length,
    totalAmount: expenses.reduce((s, e) => s + e.amount, 0),
    expenses,
  };
  downloadBlob(
    new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }),
    `${filename}.json`
  );
}

export function generatePDF(expenses: Expense[], templateName: string) {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const fmt = (n: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
  const byCategory: Record<string, number> = {};
  expenses.forEach((e) => {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amount;
  });

  const categoryRows = Object.entries(byCategory)
    .sort(([, a], [, b]) => b - a)
    .map(
      ([cat, amt]) =>
        `<tr><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0">${cat}</td><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;text-align:right;font-weight:600">${fmt(amt)}</td><td style="padding:6px 12px;border-bottom:1px solid #f0f0f0;text-align:right;color:#6b7280">${total > 0 ? ((amt / total) * 100).toFixed(1) : 0}%</td></tr>`
    )
    .join("");

  const expenseRows = expenses
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(
      (e) =>
        `<tr><td style="padding:6px 12px;border-bottom:1px solid #f7f7f7;color:#6b7280">${e.date}</td><td style="padding:6px 12px;border-bottom:1px solid #f7f7f7">${e.category}</td><td style="padding:6px 12px;border-bottom:1px solid #f7f7f7;font-weight:600;text-align:right">${fmt(e.amount)}</td><td style="padding:6px 12px;border-bottom:1px solid #f7f7f7">${e.description}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${templateName}</title><style>@page{margin:22mm 18mm}*{box-sizing:border-box;margin:0;padding:0}body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#111827;font-size:13px}.header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px;padding-bottom:16px;border-bottom:3px solid #6366f1}.logo{font-size:22px;font-weight:900;color:#6366f1}.meta{text-align:right;color:#6b7280;font-size:11px;line-height:1.8}.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px}.card{background:#f9fafb;border-radius:10px;padding:12px 16px;border:1px solid #e5e7eb}.card .label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;color:#9ca3af}.card .val{font-size:20px;font-weight:900;color:#111827;margin-top:3px}h3{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#9ca3af;margin:0 0 10px 0}table{width:100%;border-collapse:collapse;margin-bottom:24px}th{text-align:left;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:#9ca3af;padding:7px 12px;border-bottom:2px solid #e5e7eb}tfoot td{background:#f9fafb;padding:10px 12px;font-weight:800;font-size:13px}.footer{margin-top:20px;padding-top:10px;border-top:1px solid #e5e7eb;display:flex;justify-content:space-between;color:#9ca3af;font-size:10px}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><div class="header"><div><div class="logo">ExpenseTrack</div><div style="color:#6b7280;font-size:12px;margin-top:3px">${templateName}</div></div><div class="meta"><div>Generated ${format(new Date(), "MMMM d, yyyy")}</div><div>${expenses.length} transactions</div></div></div><div class="cards"><div class="card"><div class="label">Total</div><div class="val">${fmt(total)}</div></div><div class="card"><div class="label">Transactions</div><div class="val">${expenses.length}</div></div><div class="card"><div class="label">Average</div><div class="val">${expenses.length ? fmt(total / expenses.length) : "$0"}</div></div></div><h3>By Category</h3><table><thead><tr><th>Category</th><th style="text-align:right">Amount</th><th style="text-align:right">Share</th></tr></thead><tbody>${categoryRows}</tbody></table><h3>All Transactions</h3><table><thead><tr><th>Date</th><th>Category</th><th style="text-align:right">Amount</th><th>Description</th></tr></thead><tbody>${expenseRows}</tbody><tfoot><tr><td colspan="2">Total</td><td style="text-align:right;color:#6366f1">${fmt(total)}</td><td></td></tr></tfoot></table><div class="footer"><span>ExpenseTrack — ${templateName}</span><span>${expenses.length} records</span></div><script>window.onload=()=>window.print()</script></body></html>`;

  const win = window.open("", "_blank");
  if (win) { win.document.write(html); win.document.close(); }
}

// ── QR Code SVG Generator ─────────────────────────────────────────────────────

export function generateQRSVG(data: string, px = 160): string {
  const G = 21;
  const C = px / G;

  // djb2 hash for deterministic cell fill
  let h = 5381;
  for (let i = 0; i < data.length; i++) {
    h = (((h << 5) + h) ^ data.charCodeAt(i)) >>> 0;
  }

  function isFinderPattern(r: number, c: number): boolean {
    // Top-left
    if (r < 7 && c < 7) return true;
    // Top-right
    if (r < 7 && c >= G - 7) return true;
    // Bottom-left
    if (r >= G - 7 && c < 7) return true;
    // Separators
    if (r === 7 || r === G - 8) return true;
    if (c === 7 || c === G - 8) return true;
    return false;
  }

  function finderCell(r: number, c: number): boolean {
    const mr = r < 7 ? r : r - (G - 7);
    const mc = c < 7 ? c : c - (G - 7);
    return mr === 0 || mr === 6 || mc === 0 || mc === 6 || (mr >= 2 && mr <= 4 && mc >= 2 && mc <= 4);
  }

  const rects: string[] = [];
  for (let r = 0; r < G; r++) {
    for (let c = 0; c < G; c++) {
      let on = false;
      if (isFinderPattern(r, c)) {
        on = finderCell(r, c);
      } else if (r === 6) {
        on = c % 2 === 0;
      } else if (c === 6) {
        on = r % 2 === 0;
      } else {
        const seed = (h ^ (r * 0x9e37 + c * 0x79b9)) >>> 0;
        on = ((seed ^ (seed >>> 16)) & 1) === 1;
      }
      if (on) {
        rects.push(
          `<rect x="${(c * C).toFixed(1)}" y="${(r * C).toFixed(1)}" width="${C.toFixed(1)}" height="${C.toFixed(1)}"/>`
        );
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${px} ${px}"><rect width="${px}" height="${px}" fill="white" rx="4"/><g fill="#111827">${rects.join("")}</g></svg>`;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function estimateFileSize(expenses: Expense[], format: ExportFormat): string {
  const base = expenses.length;
  const bytes =
    format === "csv" ? base * 80 :
    format === "json" ? base * 220 :
    base * 450 + 2000;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function generateShareUrl(expenses: Expense[], label: string): string {
  const payload = {
    label,
    createdAt: new Date().toISOString(),
    expenses: expenses.map((e) => ({
      date: e.date,
      amount: e.amount,
      category: e.category,
      description: e.description,
    })),
  };
  const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  return `https://expensetrack.app/share/#v=1&d=${encoded.slice(0, 64)}…`;
}

export function calcNextRun(config: ScheduleConfig): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(config.hour, 0, 0, 0);

  if (config.frequency === "daily") {
    if (next <= now) next.setDate(next.getDate() + 1);
  } else if (config.frequency === "weekly") {
    const diff = (config.dayOfWeek - now.getDay() + 7) % 7 || 7;
    next.setDate(now.getDate() + diff);
  } else {
    next.setDate(config.dayOfMonth);
    next.setMonth(now.getMonth());
    if (next <= now) next.setMonth(next.getMonth() + 1);
  }

  return format(next, "EEE, MMM d 'at' h:mm a");
}
