"use client";

import { useEffect, useState } from "react";
import type { Expense } from "@/types/expense";
import type { JournalEntry } from "@/types/accounting";
import { fetchAllExpenses, fetchExpenseEntries, fetchTradeEntries } from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import {
  buildFixedAssets,
  getDefaultPeriod,
  getPeriodOptions,
} from "@/lib/generalAccounting";
import GeneralAccountingView from "@/components/accounting/general/GeneralAccountingView";

export default function GeneralAccountingLoader() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [expenseEntries, setExpenseEntries] = useState<JournalEntry[]>([]);
  const [tradeEntries, setTradeEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const allExpenses = await fetchAllExpenses();
        const allExpenseEntries = await fetchExpenseEntries();
        const allTradeEntries = await fetchTradeEntries();
        setExpenses(allExpenses);
        setExpenseEntries(allExpenseEntries);
        setTradeEntries(allTradeEntries);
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
  const entries = [...expenseEntries, ...tradeEntries];
  entries.sort((a, b) => a.date.localeCompare(b.date));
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
