"use client";

import { useTranslation } from "@/i18n/TranslationContext";

type PurchasesVsSalesChartProps = {
  months?: string[];
  sales?: number[];
  purchases?: number[];
  className?: string;
};

export default function PurchasesVsSalesChart({
  months = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"],
  sales = [58, 66, 74, 62, 88, 96],
  purchases = [38, 44, 41, 52, 49, 61],
  className,
}: PurchasesVsSalesChartProps) {
  const { t } = useTranslation();
  const allValues = [...sales, ...purchases];
  const maxValue = Math.max(...allValues, 1);
  const normalizedSales = sales.map(v => (v / maxValue) * 100);
  const normalizedPurchases = purchases.map(v => (v / maxValue) * 100);

  return (
    <div className={className}>
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div>
          <h3 className="text-[14.5px] font-semibold text-slate-900">{t("purch.purchasesVsSalesChart.title")}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{t("purch.purchasesVsSalesChart.subtitle")}</p>
        </div>
        <div className="flex gap-14 text-[11px] font-medium text-slate-500">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-[3px] bg-indigo-600" />
            {t("purch.purchasesVsSalesChart.legendSales")}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-[3px] bg-indigo-100" />
            {t("purch.purchasesVsSalesChart.legendPurchases")}
          </span>
        </div>
      </div>
      <div className="px-5 py-4">
        <div className="flex items-end gap-4 h-40">
          {months.map((month, i) => (
            <div
              key={month}
              className="flex flex-1 h-full items-end gap-2 group min-w-0"
            >
              <div className="b flex-1 bg-indigo-600 rounded-t opacity-100 group-hover:opacity-80 transition-all duration-200" style={{ height: `${normalizedSales[i] ?? 0}%` }} />
              <div className="b soft flex-1 bg-indigo-100 rounded-t opacity-100 group-hover:opacity-80 transition-all duration-200" style={{ height: `${normalizedPurchases[i] ?? 0}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-slate-400 overflow-hidden">
          {months.map((m) => (
            <span key={m} className="truncate max-w-full">{m}</span>
          ))}
        </div>
      </div>
    </div>
  );
}