"use client";

import type { ChangeEvent } from "react";
import { useTranslation } from "@/i18n/TranslationContext";

type ExpenseFiltersProps = {
  month: string;
  unpaidOnly: boolean;
  onMonthChange: (month: string) => void;
  onUnpaidOnlyChange: (unpaidOnly: boolean) => void;
};

export default function ExpenseFilters({
  month,
  unpaidOnly,
  onMonthChange,
  onUnpaidOnlyChange,
}: ExpenseFiltersProps) {
  const { t } = useTranslation();
  function handleMonthChange(e: ChangeEvent<HTMLInputElement>) {
    onMonthChange(e.target.value);
  }

  function handleAllMonths() {
    onMonthChange("");
  }

  function handleUnpaidChange(e: ChangeEvent<HTMLInputElement>) {
    onUnpaidOnlyChange(e.target.checked);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-[14px] border border-slate-200 bg-white p-3 shadow-card">
      <input
        type="month"
        value={month}
        onChange={handleMonthChange}
        className="h-9 rounded-lg border border-slate-200 px-2 text-[13px]"
      />
      <button
        type="button"
        onClick={handleAllMonths}
        className={
          month === ""
            ? "h-9 rounded-lg bg-indigo-600 px-3 text-[13px] font-medium text-white"
            : "h-9 rounded-lg px-3 text-[13px] text-slate-600 hover:bg-slate-100"
        }
      >
        {t("expenses.allMonths")}
      </button>
      <label className="flex items-center gap-2 text-[13px] text-slate-700">
        <input type="checkbox" checked={unpaidOnly} onChange={handleUnpaidChange} />
        {t("expenses.unpaidOnly")}
      </label>
    </div>
  );
}
