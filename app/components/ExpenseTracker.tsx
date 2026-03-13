"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { PlusCircle, Download, LayoutDashboard, List, Wallet } from "lucide-react";
import { Expense, FilterState } from "../types/expense";
import { loadExpenses, saveExpenses } from "../utils/storage";
import {
  calculateSummary,
  filterExpenses,
  exportToCSV,
  generateId,
} from "../utils/calculations";
import SummaryCards from "./SummaryCards";
import Charts from "./Charts";
import FilterBar from "./FilterBar";
import ExpenseList from "./ExpenseList";
import ExpenseForm from "./ExpenseForm";
import DeleteConfirmModal from "./DeleteConfirmModal";
import CategoryBreakdown from "./CategoryBreakdown";
import Toast, { ToastMessage } from "./Toast";

type Tab = "dashboard" | "expenses";

const DEFAULT_FILTERS: FilterState = {
  search: "",
  category: "All",
  dateFrom: "",
  dateTo: "",
};

export default function ExpenseTracker() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [tab, setTab] = useState<Tab>("dashboard");
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setMounted(true);
  }, []);

  const addToast = useCallback((type: "success" | "error", message: string) => {
    const id = generateId();
    setToasts((t) => [...t, { id, type, message }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((t) => t.filter((toast) => toast.id !== id));
  }, []);

  const summary = useMemo(() => calculateSummary(expenses), [expenses]);

  const filteredExpenses = useMemo(
    () =>
      filterExpenses(expenses, filters).sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [expenses, filters]
  );

  function handleSave(expense: Expense) {
    const isEdit = expenses.some((e) => e.id === expense.id);
    const updated = isEdit
      ? expenses.map((e) => (e.id === expense.id ? expense : e))
      : [expense, ...expenses];
    setExpenses(updated);
    saveExpenses(updated);
    setShowForm(false);
    setEditingExpense(null);
    addToast("success", isEdit ? "Expense updated!" : "Expense added!");
  }

  function handleDelete(id: string) {
    const updated = expenses.filter((e) => e.id !== id);
    setExpenses(updated);
    saveExpenses(updated);
    setDeletingId(null);
    addToast("success", "Expense deleted.");
  }

  function handleEdit(expense: Expense) {
    setEditingExpense(expense);
    setShowForm(true);
  }

  function handleExport(all = false) {
    try {
      const data = all ? expenses : filteredExpenses;
      exportToCSV(data);
      addToast("success", `Exported ${data.length} expenses to CSV`);
    } catch {
      addToast("error", "Export failed. Please try again.");
    }
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-400">
          <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center shadow-sm shadow-indigo-200">
              <Wallet className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 leading-none">ExpenseTrack</h1>
              <p className="text-xs text-gray-400 leading-none mt-0.5">Personal Finance</p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex items-center bg-gray-100 rounded-xl p-1 gap-0.5">
            <button
              onClick={() => setTab("dashboard")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                tab === "dashboard"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </button>
            <button
              onClick={() => setTab("expenses")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                tab === "expenses"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Expenses
              {expenses.length > 0 && (
                <span className="bg-indigo-100 text-indigo-600 text-xs font-semibold px-1.5 py-0.5 rounded-full">
                  {expenses.length}
                </span>
              )}
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExport()}
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-colors"
              title="Export to CSV"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Export</span>
            </button>
            <button
              onClick={() => {
                setEditingExpense(null);
                setShowForm(true);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 active:scale-[0.97] transition-all shadow-sm shadow-indigo-200"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {tab === "dashboard" && (
          <>
            <SummaryCards summary={summary} />
            <Charts summary={summary} expenses={expenses} />
            <CategoryBreakdown summary={summary} />

            {/* Recent Expenses Preview */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-gray-900">Recent Expenses</h3>
                <button
                  onClick={() => setTab("expenses")}
                  className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  View all →
                </button>
              </div>
              <ExpenseList
                expenses={expenses
                  .slice()
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .slice(0, 5)}
                onEdit={handleEdit}
                onDelete={(id) => setDeletingId(id)}
              />
            </div>

            {/* Export Data */}
            <div className="flex justify-end">
              <button
                onClick={() => handleExport(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
              >
                <Download className="w-4 h-4" />
                Export Data
              </button>
            </div>
          </>
        )}

        {tab === "expenses" && (
          <>
            <FilterBar
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500">
                <span className="font-semibold text-gray-900">{filteredExpenses.length}</span>{" "}
                {filteredExpenses.length === 1 ? "expense" : "expenses"} found
              </p>
              <button
                onClick={() => handleExport()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 text-gray-600 text-xs font-medium hover:bg-gray-50 transition-colors sm:hidden"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
            <ExpenseList
              expenses={filteredExpenses}
              onEdit={handleEdit}
              onDelete={(id) => setDeletingId(id)}
            />
          </>
        )}
      </main>

      {/* Modals */}
      {showForm && (
        <ExpenseForm
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingExpense(null);
          }}
          editingExpense={editingExpense}
        />
      )}

      {deletingId && (
        <DeleteConfirmModal
          onConfirm={() => handleDelete(deletingId)}
          onCancel={() => setDeletingId(null)}
        />
      )}

      {/* Toasts */}
      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
