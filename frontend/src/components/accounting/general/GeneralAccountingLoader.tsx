"use client";

import { useEffect, useState } from "react";
import type { FixedAsset, JournalEntry } from "@/types/accounting";
import {
  fetchExpenseEntries,
  fetchFixedAssets,
  fetchOpeningEntries,
  fetchStockEntries,
  fetchTradeEntries,
} from "@/lib/expenseApi";
import { getToday } from "@/lib/expenseHelpers";
import { getDefaultPeriod, getPeriodOptions } from "@/lib/generalAccounting";
import GeneralAccountingView from "@/components/accounting/general/GeneralAccountingView";

export default function GeneralAccountingLoader() {
  const [fixedAssets, setFixedAssets] = useState<FixedAsset[]>([]);
  const [openingEntries, setOpeningEntries] = useState<JournalEntry[]>([]);
  const [stockEntries, setStockEntries] = useState<JournalEntry[]>([]);
  const [expenseEntries, setExpenseEntries] = useState<JournalEntry[]>([]);
  const [tradeEntries, setTradeEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadExpenses() {
      try {
        const allOpeningEntries = await fetchOpeningEntries();
        const allStockEntries = await fetchStockEntries();
        const allExpenseEntries = await fetchExpenseEntries();
        const allTradeEntries = await fetchTradeEntries();
        const allFixedAssets = await fetchFixedAssets();
        setFixedAssets(allFixedAssets);
        setOpeningEntries(allOpeningEntries);
        setStockEntries(allStockEntries);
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
  const entries = [...openingEntries, ...stockEntries, ...expenseEntries, ...tradeEntries];
  entries.sort((a, b) => a.date.localeCompare(b.date));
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
