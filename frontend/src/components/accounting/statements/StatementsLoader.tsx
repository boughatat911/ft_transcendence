"use client";

import { useEffect, useState } from "react"; // package
import type { InventoryValue, StockCount } from "@/types/accounting"; // local file
import { fetchInventoryValue, fetchStatementYears, fetchStockCounts } from "@/lib/expenseApi"; // local file
import StatementsView from "@/components/accounting/statements/StatementsView"; // local file

export default function StatementsLoader() {
  const [stockCounts, setStockCounts] = useState<StockCount[]>([]);
  const [inventoryValue, setInventoryValue] = useState<InventoryValue | null>(null);
  const [years, setYears] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    async function loadStatements() {
      try {
        const allCounts = await fetchStockCounts();
        const todayValue = await fetchInventoryValue();
        const allYears = await fetchStatementYears();
        setStockCounts(allCounts);
        setInventoryValue(todayValue);
        setYears(allYears);
      } catch {
        setLoadError("Could not load your annual statements.");
      } finally {
        setIsLoading(false);
      }
    }
    loadStatements();
  }, []);

  function handleSaved(saved: StockCount) {
    // NEW CONCEPT: spread + sort — a new array with the saved count added, kept in date order.
    const updated = [...stockCounts, saved];
    updated.sort((a, b) => a.countDate.localeCompare(b.countDate));
    setStockCounts(updated);
  }

  if (isLoading) {
    return <p className="text-[13px] text-slate-500">Loading your annual statements...</p>;
  }

  if (loadError !== "" || inventoryValue === null) {
    return <p className="text-[13px] text-red-600">{loadError}</p>;
  }

  return (
    <StatementsView
      stockCounts={stockCounts}
      inventoryValue={inventoryValue}
      years={years}
      onStockCountSaved={handleSaved}
    />
  );
}
