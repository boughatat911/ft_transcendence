"use client";

import { useEffect, useState } from "react";
import type { Expense } from "@/types/expense";
import type { JournalEntry } from "@/types/accounting";
import { fetchAllExpenses, fetchExpenseEntries } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getPeriodOptions } from "@/lib/generalAccounting";
import { buildCostLines, buildExcludedCharges } from "@/lib/costAccounting";
import CostAccountingView from "@/components/accounting/cost/CostAccountingView";

export default function CostAccountingLoader() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const allExpenses = await fetchAllExpenses();
        const allEntries = await fetchExpenseEntries();
        setExpenses(allExpenses);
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

  if (loadError !== "") {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  const today = getToday();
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
