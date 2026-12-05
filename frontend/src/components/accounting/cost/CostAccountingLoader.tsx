"use client";

import { useEffect, useState } from "react";
import type { CostSummary, JournalEntry } from "@/types/accounting";
import { fetchCostSummary, fetchExpenseEntries } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getPeriodOptions } from "@/lib/generalAccounting";
import CostAccountingView from "@/components/accounting/cost/CostAccountingView";

export default function CostAccountingLoader() {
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
        setLoadError("Could not load your expenses.");
      } finally {
        setIsLoading(false);
      }
    }
    loadExpenses();
  }, []);

  if (isLoading) {
    return <p className="text-[13px] text-slate-500">Loading your expenses...</p>;
  }

  if (loadError !== "" || summary === null) {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  const today = getToday();
  const costLines = summary.costLines;
  const excludedCharges = summary.excludedCharges;

  const dates = [...entries.map((entry) => entry.date), ...costLines.map((line) => line.date)];
  const periodOptions = getPeriodOptions(dates);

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
