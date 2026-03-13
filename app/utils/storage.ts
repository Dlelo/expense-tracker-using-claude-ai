import { Expense } from "../types/expense";

const STORAGE_KEY = "expense_tracker_data";

export function loadExpenses(): Expense[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : getSampleData();
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function getSampleData(): Expense[] {
  const today = new Date();
  const fmt = (d: Date) => d.toISOString().split("T")[0];
  const daysAgo = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() - n);
    return fmt(d);
  };

  const samples: Expense[] = [
    { id: "1", date: daysAgo(1), amount: 45.50, category: "Food", description: "Grocery shopping", createdAt: new Date().toISOString() },
    { id: "2", date: daysAgo(2), amount: 12.00, category: "Transportation", description: "Uber ride", createdAt: new Date().toISOString() },
    { id: "3", date: daysAgo(3), amount: 89.99, category: "Shopping", description: "New shoes", createdAt: new Date().toISOString() },
    { id: "4", date: daysAgo(5), amount: 15.75, category: "Entertainment", description: "Movie ticket", createdAt: new Date().toISOString() },
    { id: "5", date: daysAgo(7), amount: 120.00, category: "Bills", description: "Electric bill", createdAt: new Date().toISOString() },
    { id: "6", date: daysAgo(8), amount: 32.40, category: "Food", description: "Restaurant dinner", createdAt: new Date().toISOString() },
    { id: "7", date: daysAgo(10), amount: 9.99, category: "Entertainment", description: "Streaming subscription", createdAt: new Date().toISOString() },
    { id: "8", date: daysAgo(12), amount: 55.00, category: "Transportation", description: "Gas fill-up", createdAt: new Date().toISOString() },
    { id: "9", date: daysAgo(15), amount: 200.00, category: "Bills", description: "Internet bill", createdAt: new Date().toISOString() },
    { id: "10", date: daysAgo(18), amount: 78.30, category: "Food", description: "Weekly groceries", createdAt: new Date().toISOString() },
    { id: "11", date: daysAgo(20), amount: 149.99, category: "Shopping", description: "Clothing", createdAt: new Date().toISOString() },
    { id: "12", date: daysAgo(25), amount: 25.00, category: "Other", description: "Miscellaneous", createdAt: new Date().toISOString() },
  ];

  saveExpenses(samples);
  return samples;
}
