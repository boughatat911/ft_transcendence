"use client";

import { useEffect, useState } from "react";
import type { Expense } from "@/types/expense";
import { fetchAllExpenses } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { buildJournalEntries, getDefaultPeriod, getPeriodOptions } from "@/lib/generalAccounting";
import { buildCostLines, buildExcludedCharges } from "@/lib/costAccounting";
import CostAccountingView from "@/components/accounting/cost/CostAccountingView";

export default function CostAccountingLoader() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const allExpenses = await fetchAllExpenses();
        setExpenses(allExpenses);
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

  if (loadError !== "") {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  const today = getToday();
  const entries = buildJournalEntries(expenses, today);
  const costLines = buildCostLines(expenses, today);
  const excludedCharges = buildExcludedCharges(expenses);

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
