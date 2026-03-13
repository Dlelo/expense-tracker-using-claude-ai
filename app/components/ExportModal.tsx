"use client";

import { useState, useMemo, useCallback } from "react";
import {
  X,
  FileText,
  FileJson,
  Printer,
  ChevronRight,
  Calendar,
  Tag,
  FileDown,
  CheckSquare,
  Square,
  Check,
} from "lucide-react";
import { Expense, Category } from "../types/expense";
import { CATEGORIES, CATEGORY_BG, formatCurrency, formatDate } from "../utils/calculations";
import {
  ExportFormat,
  ExportOptions,
  applyExportFilters,
  runExport,
} from "../utils/exportUtils";
import { format } from "date-fns";

interface Props {
  expenses: Expense[];
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

type Step = "configure" | "preview" | "exporting" | "done";

const FORMAT_OPTIONS: {
  id: ExportFormat;
  label: string;
  desc: string;
  icon: React.ElementType;
  color: string;
}[] = [
  {
    id: "csv",
    label: "CSV",
    desc: "Spreadsheet compatible",
    icon: FileText,
    color: "text-emerald-600",
  },
  {
    id: "json",
    label: "JSON",
    desc: "Developer friendly",
    icon: FileJson,
    color: "text-blue-600",
  },
  {
    id: "pdf",
    label: "PDF",
    desc: "Print-ready report",
    icon: Printer,
    color: "text-purple-600",
  },
];

const PREVIEW_LIMIT = 6;

export default function ExportModal({ expenses, onClose, onSuccess }: Props) {
  const [step, setStep] = useState<Step>("configure");
  const [format_, setFormat] = useState<ExportFormat>("csv");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [filename, setFilename] = useState(
    `expenses_${format(new Date(), "yyyy-MM-dd")}`
  );
  const [progress, setProgress] = useState(0);

  const allCatsSelected = categories.length === 0;

  const filtered = useMemo(
    () =>
      applyExportFilters(expenses, {
        dateFrom,
        dateTo,
        categories,
      }).sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, dateFrom, dateTo, categories]
  );

  const totalAmount = useMemo(
    () => filtered.reduce((s, e) => s + e.amount, 0),
    [filtered]
  );

  function toggleCategory(cat: Category) {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  const handleExport = useCallback(async () => {
    setStep("exporting");
    setProgress(0);
    const opts: ExportOptions = {
      format: format_,
      filename,
      dateFrom,
      dateTo,
      categories,
    };
    try {
      await runExport(expenses, opts, setProgress);
      setStep("done");
      setTimeout(() => {
        onSuccess(
          `${filtered.length} expenses exported as ${format_.toUpperCase()}`
        );
        onClose();
      }, 900);
    } catch {
      setStep("configure");
    }
  }, [format_, filename, dateFrom, dateTo, categories, expenses, filtered.length, onSuccess, onClose]);

  const ext = format_ === "json" ? "json" : format_ === "pdf" ? "pdf" : "csv";

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden">

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center">
              <FileDown className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Export Data</h2>
              <p className="text-xs text-gray-400">Configure and download your expense data</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Step indicator */}
            <div className="hidden sm:flex items-center gap-1.5">
              {(["configure", "preview"] as Step[]).map((s, i) => (
                <div key={s} className="flex items-center gap-1.5">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                      step === s
                        ? "bg-indigo-600 text-white"
                        : step === "preview" && s === "configure"
                        ? "bg-indigo-100 text-indigo-600"
                        : step === "exporting" || step === "done"
                        ? "bg-indigo-100 text-indigo-600"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {(step === "preview" && s === "configure") ||
                    step === "exporting" ||
                    step === "done" ? (
                      <Check className="w-3 h-3" />
                    ) : (
                      i + 1
                    )}
                  </div>
                  <span className="text-xs text-gray-500 capitalize">{s}</span>
                  {i === 0 && <ChevronRight className="w-3 h-3 text-gray-300" />}
                </div>
              ))}
            </div>
            <button
              onClick={onClose}
              disabled={step === "exporting"}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="flex-1 overflow-y-auto">

          {/* CONFIGURE STEP */}
          {step === "configure" && (
            <div className="p-6 space-y-6">

              {/* Format selector */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Export Format
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {FORMAT_OPTIONS.map(({ id, label, desc, icon: Icon, color }) => (
                    <button
                      key={id}
                      onClick={() => setFormat(id)}
                      className={`relative flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-center ${
                        format_ === id
                          ? "border-indigo-500 bg-indigo-50/60 shadow-sm"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      {format_ === id && (
                        <span className="absolute top-2 right-2 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </span>
                      )}
                      <Icon className={`w-6 h-6 ${format_ === id ? color : "text-gray-400"}`} />
                      <div>
                        <p className={`text-sm font-semibold ${format_ === id ? "text-indigo-700" : "text-gray-700"}`}>
                          {label}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Date range */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-3">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  Date Range
                  <span className="text-xs font-normal text-gray-400 ml-1">(optional)</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-400 mb-1.5">From</p>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      max={dateTo || undefined}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 mb-1.5">To</p>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      min={dateFrom || undefined}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                    />
                  </div>
                </div>
                {(dateFrom || dateTo) && (
                  <button
                    onClick={() => { setDateFrom(""); setDateTo(""); }}
                    className="mt-2 text-xs text-indigo-600 hover:text-indigo-800"
                  >
                    Clear dates
                  </button>
                )}
              </div>

              {/* Categories */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                    <Tag className="w-4 h-4 text-gray-400" />
                    Categories
                  </label>
                  <button
                    onClick={() => setCategories([])}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                  >
                    {allCatsSelected ? "All selected" : `${categories.length} selected — clear`}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = categories.includes(cat);
                    return (
                      <button
                        key={cat}
                        onClick={() => toggleCategory(cat)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm transition-all ${
                          active
                            ? "border-indigo-400 bg-indigo-50 text-indigo-700 font-medium"
                            : allCatsSelected
                            ? "border-gray-200 bg-gray-50 text-gray-600"
                            : "border-gray-200 bg-white text-gray-400"
                        }`}
                      >
                        {active ? (
                          <CheckSquare className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                        ) : (
                          <Square className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" />
                        )}
                        <span className="truncate">{cat}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  {allCatsSelected
                    ? "All categories will be exported"
                    : `Only ${categories.join(", ")} will be exported`}
                </p>
              </div>

              {/* Filename */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  File Name
                </label>
                <div className="flex items-center gap-0">
                  <input
                    type="text"
                    value={filename}
                    onChange={(e) => setFilename(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                    placeholder="expenses_export"
                  />
                  <span className="px-3.5 py-2.5 rounded-r-xl border border-gray-200 bg-gray-100 text-sm text-gray-400 font-mono">
                    .{ext}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* PREVIEW STEP */}
          {step === "preview" && (
            <div className="p-6 space-y-5">
              {/* Summary bar */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Records", value: filtered.length.toString() },
                  { label: "Total Amount", value: formatCurrency(totalAmount) },
                  {
                    label: "File",
                    value: `${filename.slice(0, 16)}${filename.length > 16 ? "…" : ""}.${ext}`,
                  },
                ].map(({ label, value }) => (
                  <div
                    key={label}
                    className="bg-indigo-50 rounded-xl p-3 text-center border border-indigo-100"
                  >
                    <p className="text-xs text-indigo-400 font-medium mb-1">{label}</p>
                    <p className="text-sm font-bold text-indigo-700 truncate">{value}</p>
                  </div>
                ))}
              </div>

              {filtered.length === 0 ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-center">
                  <p className="text-sm font-medium text-amber-700">
                    No expenses match your filters
                  </p>
                  <p className="text-xs text-amber-500 mt-1">
                    Adjust your date range or categories in the previous step
                  </p>
                </div>
              ) : (
                <>
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                      Preview — first {Math.min(PREVIEW_LIMIT, filtered.length)} of{" "}
                      {filtered.length} records
                    </p>
                    <div className="rounded-xl border border-gray-200 overflow-hidden">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200">
                            <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5 uppercase tracking-wide">
                              Date
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5 uppercase tracking-wide">
                              Category
                            </th>
                            <th className="text-right text-xs font-semibold text-gray-400 px-4 py-2.5 uppercase tracking-wide">
                              Amount
                            </th>
                            <th className="text-left text-xs font-semibold text-gray-400 px-4 py-2.5 uppercase tracking-wide hidden sm:table-cell">
                              Description
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                          {filtered.slice(0, PREVIEW_LIMIT).map((e) => (
                            <tr key={e.id} className="hover:bg-gray-50/50">
                              <td className="px-4 py-2.5 text-gray-500 whitespace-nowrap">
                                {formatDate(e.date)}
                              </td>
                              <td className="px-4 py-2.5">
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${CATEGORY_BG[e.category]}`}
                                >
                                  {e.category}
                                </span>
                              </td>
                              <td className="px-4 py-2.5 text-right font-semibold text-gray-900 whitespace-nowrap">
                                {formatCurrency(e.amount)}
                              </td>
                              <td className="px-4 py-2.5 text-gray-600 hidden sm:table-cell max-w-[160px] truncate">
                                {e.description}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {filtered.length > PREVIEW_LIMIT && (
                        <div className="bg-gray-50 border-t border-gray-200 px-4 py-2.5 text-xs text-gray-400 text-center">
                          + {filtered.length - PREVIEW_LIMIT} more records not shown in preview
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* EXPORTING / DONE */}
          {(step === "exporting" || step === "done") && (
            <div className="p-12 flex flex-col items-center justify-center gap-5 min-h-[260px]">
              {step === "exporting" ? (
                <>
                  <div className="relative w-16 h-16">
                    <div className="absolute inset-0 rounded-full border-4 border-indigo-100" />
                    <div
                      className="absolute inset-0 rounded-full border-4 border-indigo-600 border-r-transparent animate-spin"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-bold text-indigo-600">{progress}%</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-800">Preparing your export…</p>
                    <p className="text-xs text-gray-400 mt-1">
                      Processing {filtered.length} records
                    </p>
                  </div>
                  <div className="w-48 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                    <Check className="w-8 h-8 text-green-600" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold text-gray-800">Export complete!</p>
                    <p className="text-xs text-gray-400 mt-1">Your file is downloading…</p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        {(step === "configure" || step === "preview") && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex-shrink-0">
            <div className="text-xs text-gray-500">
              <span className="font-semibold text-gray-800">{filtered.length}</span>{" "}
              {filtered.length === 1 ? "record" : "records"} ·{" "}
              <span className="font-semibold text-gray-800">{formatCurrency(totalAmount)}</span>
            </div>
            <div className="flex items-center gap-2">
              {step === "preview" && (
                <button
                  onClick={() => setStep("configure")}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-sm font-medium hover:bg-white transition-colors"
                >
                  ← Back
                </button>
              )}
              {step === "configure" && (
                <button
                  onClick={() => setStep("preview")}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200 active:scale-[0.97]"
                >
                  Preview
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
              {step === "preview" && (
                <button
                  onClick={handleExport}
                  disabled={filtered.length === 0}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-all shadow-sm shadow-indigo-200 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FileDown className="w-4 h-4" />
                  Export {format_.toUpperCase()}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
