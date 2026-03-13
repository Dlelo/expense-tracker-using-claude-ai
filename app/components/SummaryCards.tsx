"use client";

import { TrendingUp, TrendingDown, DollarSign, Receipt, Calendar, Tag } from "lucide-react";
import { SpendingSummary } from "../types/expense";
import { formatCurrency, CATEGORY_COLORS, CATEGORIES } from "../utils/calculations";

interface Props {
  summary: SpendingSummary;
}

export default function SummaryCards({ summary }: Props) {
  const monthChange = summary.lastMonth > 0
    ? ((summary.thisMonth - summary.lastMonth) / summary.lastMonth) * 100
    : 0;
  const isUp = monthChange > 0;

  const topCategory = CATEGORIES.reduce(
    (top, cat) =>
      summary.byCategory[cat] > (summary.byCategory[top] || 0) ? cat : top,
    CATEGORIES[0]
  );

  const cards = [
    {
      title: "Total Expenses",
      value: formatCurrency(summary.total),
      sub: `${summary.count} transactions`,
      icon: DollarSign,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      accent: "border-l-indigo-500",
    },
    {
      title: "This Month",
      value: formatCurrency(summary.thisMonth),
      sub: monthChange !== 0
        ? `${isUp ? "+" : ""}${monthChange.toFixed(1)}% vs last month`
        : "No prior month data",
      icon: Calendar,
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
      accent: "border-l-emerald-500",
      trend: monthChange !== 0 ? (isUp ? "up" : "down") : null,
      trendValue: monthChange,
    },
    {
      title: "Last Month",
      value: formatCurrency(summary.lastMonth),
      sub: "Previous month total",
      icon: Receipt,
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
      accent: "border-l-amber-500",
    },
    {
      title: "Top Category",
      value: topCategory,
      sub: formatCurrency(summary.byCategory[topCategory]),
      icon: Tag,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      accent: "border-l-purple-500",
      isCategory: true,
      categoryColor: CATEGORY_COLORS[topCategory],
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className={`bg-white rounded-2xl p-5 shadow-sm border border-gray-100 border-l-4 ${card.accent} hover:shadow-md transition-shadow`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-xl ${card.iconBg}`}>
                <Icon className={`w-5 h-5 ${card.iconColor}`} />
              </div>
              {card.trend && (
                <span
                  className={`flex items-center gap-0.5 text-xs font-medium px-2 py-1 rounded-full ${
                    card.trend === "up"
                      ? "bg-red-50 text-red-600"
                      : "bg-green-50 text-green-600"
                  }`}
                >
                  {card.trend === "up" ? (
                    <TrendingUp className="w-3 h-3" />
                  ) : (
                    <TrendingDown className="w-3 h-3" />
                  )}
                  {Math.abs(card.trendValue!).toFixed(1)}%
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 font-medium mb-1">{card.title}</p>
            {card.isCategory ? (
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: card.categoryColor }}
                />
                <p className="text-xl font-bold text-gray-900 truncate">{card.value}</p>
              </div>
            ) : (
              <p className="text-xl font-bold text-gray-900">{card.value}</p>
            )}
            <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
          </div>
        );
      })}
    </div>
  );
}
