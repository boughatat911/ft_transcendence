"use client";

import { Search, X, RotateCw } from "lucide-react";
import FilterTabs from "./FilterTabs";
import { useTranslation } from "@/i18n/TranslationContext";

export type Option = {
  value: string | number;
  label: string;
};

type Props = {
  searchQuery: string;
  onSearchChange: (val: string) => void;
  selectedEmployee: string;
  onEmployeeChange: (val: string) => void;
  employeeOptions: Option[];
  selectedPayment: string;
  onPaymentChange: (val: string) => void;
  paymentMethodOptions: Option[];
  selectedStatus: string;
  onStatusChange: (val: string) => void;
  statusTabItems: { value: string; label: string }[];
  onResetFilters: () => void;
  hasResults: boolean;
};

export default function SalesFilters({
  searchQuery,
  onSearchChange,
  selectedEmployee,
  onEmployeeChange,
  employeeOptions,
  selectedPayment,
  onPaymentChange,
  paymentMethodOptions,
  selectedStatus,
  onStatusChange,
  statusTabItems,
  onResetFilters,
  hasResults,
}: Props) {
  const { t } = useTranslation();
  return (
    <div className="rounded-[14px] border border-slate-200 bg-white shadow-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2.5 p-3.5 sm:px-4.5 border-b border-slate-100">
        <div className="relative flex-1 min-w-[200px] max-w-[280px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("sales.searchPlaceholder")}
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-8 text-[13px] outline-none placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:ring-[3px] focus:ring-indigo-50 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              aria-label={t("common.clearSearch")}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <select
          value={selectedEmployee}
          onChange={(e) => onEmployeeChange(e.target.value)}
          className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-card outline-none hover:border-slate-300 focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50 transition-all"
          aria-label={t("caisseSales.employee")}
        >
          {employeeOptions.map((opt) => (
            <option key={String(opt.value)} value={String(opt.value)}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={selectedPayment}
          onChange={(e) => onPaymentChange(e.target.value)}
          className="h-9 cursor-pointer rounded-lg border border-slate-200 bg-white px-3 text-[13px] font-medium text-slate-700 shadow-card outline-none hover:border-slate-300 focus:border-indigo-600 focus:ring-[3px] focus:ring-indigo-50 transition-all"
          aria-label={t("caisseSales.paymentMethodLabel")}
        >
          {paymentMethodOptions.map((opt) => (
            <option key={String(opt.value)} value={String(opt.value)}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="w-full sm:w-auto sm:ml-auto">
          <FilterTabs
            tabs={statusTabItems}
            activeTab={selectedStatus}
            onChange={onStatusChange}
            className="w-full sm:w-auto justify-between sm:justify-start"
          />
        </div>
      </div>

      {!hasResults && (
        <div className="p-8 text-center space-y-3">
          <p className="text-sm text-slate-500">
            {t("sales.noTransactionsMatch")}
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-indigo-600 hover:bg-slate-50 shadow-sm"
          >
            <RotateCw className="h-3.5 w-3.5" />
            {t("sales.resetAllFilters")}
          </button>
        </div>
      )}
    </div>
  );
}
