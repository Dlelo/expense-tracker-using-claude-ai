import { Expense, SpendingSummary, Category, FilterState } from "../types/expense";
import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, subMonths } from "date-fns";

export const CATEGORIES: Category[] = [
  "Food",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Bills",
  "Other",
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: "#f97316",
  Transportation: "#3b82f6",
  Entertainment: "#a855f7",
  Shopping: "#ec4899",
  Bills: "#ef4444",
  Other: "#6b7280",
};

export const CATEGORY_BG: Record<Category, string> = {
  Food: "bg-orange-100 text-orange-700",
  Transportation: "bg-blue-100 text-blue-700",
  Entertainment: "bg-purple-100 text-purple-700",
  Shopping: "bg-pink-100 text-pink-700",
  Bills: "bg-red-100 text-red-700",
  Other: "bg-gray-100 text-gray-700",
};

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "MMM d, yyyy");
  } catch {
    return dateStr;
  }
}

export function calculateSummary(expenses: Expense[]): SpendingSummary {
  const now = new Date();
  const thisMonthStart = startOfMonth(now);
  const thisMonthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const thisMonth = expenses
    .filter((e) => {
      try {
        return isWithinInterval(parseISO(e.date), {
          start: thisMonthStart,
          end: thisMonthEnd,
        });
      } catch {
        return false;
      }
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const lastMonth = expenses
    .filter((e) => {
      try {
        return isWithinInterval(parseISO(e.date), {
          start: lastMonthStart,
          end: lastMonthEnd,
        });
      } catch {
        return false;
      }
    })
    .reduce((sum, e) => sum + e.amount, 0);

  const byCategory = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = expenses
      .filter((e) => e.category === cat)
      .reduce((sum, e) => sum + e.amount, 0);
    return acc;
  }, {} as Record<Category, number>);

  return { total, thisMonth, lastMonth, byCategory, count: expenses.length };
}

export function filterExpenses(
  expenses: Expense[],
  filters: FilterState
): Expense[] {
  return expenses.filter((e) => {
    if (filters.category !== "All" && e.category !== filters.category)
      return false;
    if (filters.dateFrom && e.date < filters.dateFrom) return false;
    if (filters.dateTo && e.date > filters.dateTo) return false;
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (
        !e.description.toLowerCase().includes(q) &&
        !e.category.toLowerCase().includes(q)
      )
        return false;
    }
    return true;
  });
}

export function getMonthlyData(expenses: Expense[]) {
  const map: Record<string, number> = {};
  expenses.forEach((e) => {
    try {
      const key = format(parseISO(e.date), "MMM yyyy");
      map[key] = (map[key] || 0) + e.amount;
    } catch {
      // skip invalid dates
    }
  });

  const sorted = Object.entries(map).sort(([a], [b]) => {
    const da = new Date(a);
    const db = new Date(b);
    return da.getTime() - db.getTime();
  });

  return sorted.slice(-6).map(([month, amount]) => ({ month, amount }));
}

export function exportToCSV(expenses: Expense[]): void {
  const headers = ["Date", "Amount", "Category", "Description"];
  const rows = expenses.map((e) => [
    e.date,
    e.amount.toFixed(2),
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `expenses_${format(new Date(), "yyyy-MM-dd")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
