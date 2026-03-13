"use client";

import { Pencil, Trash2, Receipt } from "lucide-react";
import { Expense } from "../types/expense";
import { formatCurrency, formatDate, CATEGORY_BG } from "../utils/calculations";

interface Props {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export default function ExpenseList({ expenses, onEdit, onDelete }: Props) {
  if (expenses.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 text-center">
        <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Receipt className="w-7 h-7 text-gray-400" />
        </div>
        <p className="text-gray-500 font-medium">No expenses found</p>
        <p className="text-gray-400 text-sm mt-1">
          Try adjusting your filters or add a new expense
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3.5">
                Date
              </th>
              <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3.5">
                Description
              </th>
              <th className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3.5">
                Category
              </th>
              <th className="text-right text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3.5">
                Amount
              </th>
              <th className="text-right text-xs font-semibold text-gray-400 uppercase tracking-wide px-5 py-3.5">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {expenses.map((expense) => (
              <tr
                key={expense.id}
                className="hover:bg-gray-50/50 transition-colors group"
              >
                <td className="px-5 py-4 text-sm text-gray-500 whitespace-nowrap">
                  {formatDate(expense.date)}
                </td>
                <td className="px-5 py-4 text-sm text-gray-900 font-medium max-w-xs truncate">
                  {expense.description}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${CATEGORY_BG[expense.category]}`}
                  >
                    {expense.category}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm font-semibold text-gray-900 text-right whitespace-nowrap">
                  {formatCurrency(expense.amount)}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEdit(expense)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDelete(expense.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile List */}
      <div className="md:hidden divide-y divide-gray-50">
        {expenses.map((expense) => (
          <div key={expense.id} className="p-4 flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {expense.description}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_BG[expense.category]}`}
                >
                  {expense.category}
                </span>
                <span className="text-xs text-gray-400">{formatDate(expense.date)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-sm font-semibold text-gray-900">
                {formatCurrency(expense.amount)}
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => onEdit(expense)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(expense.id)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-gray-100 px-5 py-3 flex items-center justify-between bg-gray-50/50">
        <p className="text-xs text-gray-400">
          {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}
        </p>
        <p className="text-sm font-semibold text-gray-900">
          Total:{" "}
          {formatCurrency(expenses.reduce((sum, e) => sum + e.amount, 0))}
        </p>
      </div>
    </div>
  );
}
