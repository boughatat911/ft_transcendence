"use client";
import { useTranslation } from '@/i18n/TranslationContext';

import { useEffect, useState } from "react";
import type { CostSummary, JournalEntry } from "@/types/accounting";
import { fetchCostSummary, fetchExpenseEntries } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getPeriodOptions } from "@/lib/generalAccounting";
import CostAccountingView from "@/components/accounting/cost/CostAccountingView";
import { BouncingDots } from "@/components/loading-ui/bouncing-dots";

export default function CostAccountingLoader() {
  const { t, locale } = useTranslation();
  const [summary, setSummary] = useState<CostSummary | null>(null);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const costSummary = await fetchCostSummary();
        const allEntries = await fetchExpenseEntries();
        setSummary(costSummary);
        setEntries(allEntries);
      } catch {
        setLoadError(t("acct.couldNotLoadExpenses"));
      } finally {
        setIsLoading(false);
      }
    }
    loadExpenses();
  }, []);

  if (isLoading) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center rounded-[14px] border border-slate-200 bg-white p-12 shadow-card">
        <BouncingDots className="w-16 text-indigo-600" />
        <p className="mt-4 text-xs font-medium text-slate-400">{t("acct.loadingExpenses")}</p>
      </div>
    );
  }

  if (loadError !== "" || summary === null) {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  const today = getToday();
  const costLines = summary.costLines;
  const excludedCharges = summary.excludedCharges;

  const dates = [...entries.map((entry) => entry.date), ...costLines.map((line) => line.date)];
  const periodOptions = getPeriodOptions(dates, locale, t);

  return (
    <CostAccountingView
      costLines={costLines}
      excludedCharges={excludedCharges}
      entries={entries}
      periodOptions={periodOptions}
      defaultPeriod={getDefaultPeriod(periodOptions, today)}
    />
  );
}
