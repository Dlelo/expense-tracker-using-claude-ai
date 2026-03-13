"use client";

import { SpendingSummary } from "../types/expense";
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_BG, formatCurrency } from "../utils/calculations";

interface Props {
  summary: SpendingSummary;
}

export default function CategoryBreakdown({ summary }: Props) {
  const total = Object.values(summary.byCategory).reduce((s, v) => s + v, 0);
  const sorted = [...CATEGORIES]
    .filter((c) => summary.byCategory[c] > 0)
    .sort((a, b) => summary.byCategory[b] - summary.byCategory[a]);

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <h3 className="text-base font-semibold text-gray-900 mb-4">Category Breakdown</h3>
      <div className="space-y-3">
        {sorted.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No data</p>
        ) : (
          sorted.map((cat) => {
            const amount = summary.byCategory[cat];
            const pct = total > 0 ? (amount / total) * 100 : 0;
            return (
              <div key={cat}>
                <div className="flex items-center justify-between mb-1">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${CATEGORY_BG[cat]}`}
                  >
                    {cat}
                  </span>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-gray-900">
                      {formatCurrency(amount)}
                    </span>
                    <span className="text-xs text-gray-400 ml-2">{pct.toFixed(1)}%</span>
                  </div>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: CATEGORY_COLORS[cat],
                    }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
