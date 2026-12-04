"use client";

import { useEffect, useState } from "react";
import type { Expense } from "@/types/expense";
import { fetchAllExpenses } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import {
  buildFixedAssets,
  buildJournalEntries,
  getDefaultPeriod,
  getPeriodOptions,
} from "@/lib/generalAccounting";
import GeneralAccountingView from "@/components/accounting/general/GeneralAccountingView";

export default function GeneralAccountingLoader() {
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
  const fixedAssets = buildFixedAssets(expenses, today);
  const periodOptions = getPeriodOptions(entries.map((entry) => entry.date));

  return (
    <GeneralAccountingView
      entries={entries}
      fixedAssets={fixedAssets}
      periodOptions={periodOptions}
      defaultPeriod={getDefaultPeriod(periodOptions, today)}
      currentYear={today.slice(0, 4)}
    />
  );
}
