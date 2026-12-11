"use client";

import { ChevronLeft, ChevronRight, Receipt, CreditCardCheck } from "lucide-react";
import FilterTabs from "@/components/sales/FilterTabs";
import StatusBadge from "@/components/sales/StatusBadge";
import type { Purchase } from "./types";
import { useTranslation } from "@/i18n/TranslationContext";

type Props = {
  purchases: Purchase[];
  totalPurchases: number;
  filter: string;
  onFilterChange: (filter: string) => void;
  supplier: string;
  onSupplierChange: (supplier: string) => void;
  suppliers: string[];
  currentPage: number;
  onPageChange: (page: number) => void;
  totalPages: number;
  pageSize: number;
  onUpdateStatus: (id: string, status: Purchase["status"]) => void;
  onViewDetails: (purchase: Purchase) => void;
};

const getPageNumbers = (totalPages: number, currentPage: number) => {
  const pages: (number | string)[] = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("…");
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) {
      if (!pages.includes(i)) pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("…");
    if (!pages.includes(totalPages)) pages.push(totalPages);
  }
  return pages;
};

export default function PurchaseTable({
  purchases,
  totalPurchases,
  filter,
  onFilterChange,
  supplier,
  onSupplierChange,
  suppliers,
  currentPage,
  onPageChange,
  totalPages,
  pageSize,
  onUpdateStatus,
  onViewDetails,
}: Props) {
  const { t } = useTranslation();
  const tabs = [
    { value: "all", label: t("common.all") },
    { value: "paid", label: t("common.paid") },
    { value: "pending", label: t("common.pending") },
  ];
  const startIndex = totalPurchases > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endIndex = Math.min(currentPage * pageSize, totalPurchases);

  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="min-w-0">
          <h3 className="text-[14.5px] font-semibold text-slate-900">{t("purch.purchaseTable.heading")}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{t("purch.purchaseTable.subheading")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 max-w-full">
          <select
            value={supplier}
            onChange={(e) => onSupplierChange(e.target.value)}
            className="h-9 min-w-0 max-w-full rounded-lg border border-slate-200 bg-white px-3 text-[13px]"
          >
            {suppliers.map((s) => (
              <option key={s} value={s}>{s === "All suppliers" ? t("purchases.allSuppliers") : s}</option>
            ))}
          </select>
          <FilterTabs
            tabs={tabs}
            activeTab={filter}
            onChange={(v) => onFilterChange(v)}
          />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-[13px]">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">{t("purch.purchaseTable.headers.purchaseId")}</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">{t("purch.purchaseTable.headers.supplier")}</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">{t("purch.purchaseTable.headers.date")}</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-600">{t("purch.purchaseTable.headers.items")}</th>
              <th className="px-4 py-3 text-right font-semibold text-slate-600">{t("purch.purchaseTable.headers.totalCost")}</th>
              <th className="px-4 py-3 text-left font-semibold text-slate-600">{t("purch.purchaseTable.headers.paymentStatus")}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
          {purchases.length > 0 ? (purchases.map((p) => {
            const arr = p.supplier.split(' ');
            const useName = arr[0][0] + (arr[1]?.[0] || '');

            return (
              <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-4 py-3 font-semibold text-indigo-600">{p.id}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-[10px] font-semibold text-slate-700">
                      {useName.toUpperCase()}
                    </div>
                    <div>
                      <div className="font-medium text-slate-900">{p.supplier}</div>
                      {p.product && (
                        <div className="text-xs text-slate-500">{p.product}</div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-500">{p.date}</td>
                <td className="px-4 py-3 text-right">{p.items}</td>
                <td className="px-4 py-3 text-right font-medium">{p.total.toLocaleString()}</td>
                <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                  {p.status !== "Paid" && (
                    <button type="button" className="flex items-center gap-2 justify-center rounded-full bg-green-100 p-2 text-green-700 hover:bg-green-200" onClick={() => onUpdateStatus(p.id, "Paid")}>
                        <CreditCardCheck className="h-4 w-4"/>
                    </button>
                  )}
                    <button
                      type="button"
                      onClick={() => onViewDetails(p)}
                      className="cursor-pointer rounded-md border border-slate-200 px-2 py-1 text-[11.5px] text-slate-600 hover:text-slate-800"
                      title={t("purch.purchaseTable.viewDetails")}
                    >
                      <Receipt className="h-3 w-3" />
                    </button>
                  </div>
                </td>
              </tr>
            );
            })) : (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Receipt className="h-8 w-8 text-slate-300" />
                    <p className="text-sm font-semibold text-slate-700">{t("purch.purchaseTable.emptyState")}</p>
                    <p className="text-xs text-slate-500">{t("purch.purchaseTable.emptyStateHint")}</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* Pager */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-[18px] py-3 text-[12.5px] text-slate-500">
        <span>
          {purchases.length > 0 ? (
            <>
            {t("purch.purchaseTable.pagerShowing", { start: startIndex.toLocaleString(), end: endIndex.toLocaleString(), total: totalPurchases.toLocaleString() })}
            </>
          ) : (
            t("purch.purchaseTable.pagerZero")
          )}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm transition-colors"
            aria-label={t("common.previous")}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {getPageNumbers(totalPages, currentPage).map((page, idx) => {
            if (page === "…") {
              return (
                <span key={`ellipsis-${idx}`} className="flex h-[30px] w-[30px] items-center justify-center text-slate-400">
                  …
                </span>
              );
            }

            const pageNum = Number(page);
            const isActive = pageNum === currentPage;

            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => onPageChange(pageNum)}
                className={`flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border text-[12.5px] font-semibold cursor-pointer transition-colors ${
                  isActive
                    ? "border-indigo-600 bg-indigo-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-sm"
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="flex h-[30px] w-[30px] items-center justify-center rounded-[7px] border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm transition-colors"
            aria-label={t("common.next")}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
