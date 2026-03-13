export type Category =
  | "Food"
  | "Transportation"
  | "Entertainment"
  | "Shopping"
  | "Bills"
  | "Other";

export interface Expense {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  amount: number;
  category: Category;
  description: string;
  createdAt: string; // ISO datetime
}

export interface ExpenseFormData {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

export interface FilterState {
  dateFrom: string;
  dateTo: string;
  category: Category | "All";
  search: string;
}

export interface SpendingSummary {
  total: number;
  thisMonth: number;
  lastMonth: number;
  byCategory: Record<Category, number>;
  count: number;
}
