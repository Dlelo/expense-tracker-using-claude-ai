"use client";

import { useState, useEffect } from "react";
import { X, PlusCircle, Save } from "lucide-react";
import { Expense, ExpenseFormData, Category } from "../types/expense";
import { CATEGORIES, generateId } from "../utils/calculations";

interface Props {
  onSave: (expense: Expense) => void;
  onCancel: () => void;
  editingExpense?: Expense | null;
}

const DEFAULT_FORM: ExpenseFormData = {
  date: new Date().toISOString().split("T")[0],
  amount: "",
  category: "Food",
  description: "",
};

interface Errors {
  date?: string;
  amount?: string;
  description?: string;
}

export default function ExpenseForm({ onSave, onCancel, editingExpense }: Props) {
  const [form, setForm] = useState<ExpenseFormData>(DEFAULT_FORM);
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (editingExpense) {
      setForm({
        date: editingExpense.date,
        amount: editingExpense.amount.toString(),
        category: editingExpense.category,
        description: editingExpense.description,
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setErrors({});
    setTouched({});
  }, [editingExpense]);

  function validate(data: ExpenseFormData): Errors {
    const e: Errors = {};
    if (!data.date) e.date = "Date is required";
    if (!data.amount) {
      e.amount = "Amount is required";
    } else if (isNaN(Number(data.amount)) || Number(data.amount) <= 0) {
      e.amount = "Amount must be a positive number";
    } else if (Number(data.amount) > 1000000) {
      e.amount = "Amount seems too large";
    }
    if (!data.description.trim()) {
      e.description = "Description is required";
    } else if (data.description.trim().length < 2) {
      e.description = "Description must be at least 2 characters";
    }
    return e;
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    setForm(updated);
    if (touched[name]) {
      setErrors(validate(updated));
    }
  }

  function handleBlur(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors(validate(form));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ date: true, amount: true, description: true });
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const expense: Expense = {
      id: editingExpense?.id ?? generateId(),
      date: form.date,
      amount: parseFloat(Number(form.amount).toFixed(2)),
      category: form.category as Category,
      description: form.description.trim(),
      createdAt: editingExpense?.createdAt ?? new Date().toISOString(),
    };
    onSave(expense);
  }

  const isEditing = !!editingExpense;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            {isEditing ? (
              <Save className="w-5 h-5 text-indigo-600" />
            ) : (
              <PlusCircle className="w-5 h-5 text-indigo-600" />
            )}
            <h2 className="text-lg font-semibold text-gray-900">
              {isEditing ? "Edit Expense" : "Add New Expense"}
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Date
            </label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              onBlur={handleBlur}
              max={new Date().toISOString().split("T")[0]}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                errors.date && touched.date
                  ? "border-red-400 bg-red-50"
                  : "border-gray-200 bg-gray-50 hover:border-gray-300 focus:bg-white"
              }`}
            />
            {errors.date && touched.date && (
              <p className="mt-1 text-xs text-red-600">{errors.date}</p>
            )}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">
                $
              </span>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                onBlur={handleBlur}
                step="0.01"
                min="0.01"
                placeholder="0.00"
                className={`w-full pl-7 pr-3.5 py-2.5 rounded-xl border text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                  errors.amount && touched.amount
                    ? "border-red-400 bg-red-50"
                    : "border-gray-200 bg-gray-50 hover:border-gray-300 focus:bg-white"
                }`}
              />
            </div>
            {errors.amount && touched.amount && (
              <p className="mt-1 text-xs text-red-600">{errors.amount}</p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Category
            </label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              onBlur={handleBlur}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:border-gray-300 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Description
            </label>
            <input
              type="text"
              name="description"
              value={form.description}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="What did you spend on?"
              maxLength={100}
              className={`w-full px-3.5 py-2.5 rounded-xl border text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors ${
                errors.description && touched.description
                  ? "border-red-400 bg-red-50"
                  : "border-gray-200 bg-gray-50 hover:border-gray-300 focus:bg-white"
              }`}
            />
            {errors.description && touched.description && (
              <p className="mt-1 text-xs text-red-600">{errors.description}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 active:scale-[0.98] transition-all shadow-sm shadow-indigo-200"
            >
              {isEditing ? "Save Changes" : "Add Expense"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
